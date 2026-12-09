import type { AppDispatch, RootState } from '@/store';
import { authActions } from '@/store/auth/authActions';
import { resolveAccountSwitch, switchAccount } from '@/utils/accountUtils';
import { coreApi as defaultCoreApi, CoreApiError, type CoreApi } from '@/laffitto/core/coreApi';
import type { Membership } from '@/laffitto/core/types';
import {
  coreSignedIn,
  laffittoSignedOut,
  sessionFailed,
  sessionStarted,
  tenantActivated,
} from './laffittoSessionSlice';

/**
 * Login Laffitto → Sessão Chatwoot (docs/adr/0002).
 *
 * 1. Login no Core (cookie Supabase).
 * 2. Garante que o Tenant ativo é um em que o Membro atende (não limpeza).
 * 3. `POST /api/mobile/chatwoot-session` → sso_auth_token de uso único.
 * 4. `authActions.loginWithSso` do Upstream abre a sessão nativa do Chatwoot.
 * 5. A Chatwoot Account ativa passa a ser a do Tenant.
 */

type GetState = () => RootState;
type LaffittoThunk<R = void> = (dispatch: AppDispatch, getState: GetState) => Promise<R>;

export class LaffittoAccessError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LaffittoAccessError';
  }
}

const NO_SERVICE_ACCESS = 'Seu perfil ainda não tem acesso às conversas pelo app.';

export const isServiceMembership = (m: Membership) =>
  m.role !== 'limpeza' && m.tenant?.status !== 'suspended';

/** Mensagem para o Membro, em pt-BR, a partir de qualquer falha do fluxo. */
export const describeSessionError = (error: unknown): string => {
  if (error instanceof LaffittoAccessError) return error.message;
  if (error instanceof CoreApiError) {
    if (error.status === 0) return 'Sem conexão. Verifique a internet e tente novamente.';
    if (error.status === 401) return 'E-mail ou senha incorretos.';
    if (error.status === 429) return 'Muitas tentativas. Aguarde um pouco e tente novamente.';
    if (error.isConversationsForbidden) return NO_SERVICE_ACCESS;
    if (error.status === 404) return 'As conversas ainda não estão ativas para esta empresa.';
    return error.message;
  }
  return 'Não foi possível abrir as conversas. Tente novamente.';
};

/** Abre (ou reabre) a Sessão Chatwoot do Tenant ativo no Core. */
export const openChatwootSession =
  (api: CoreApi = defaultCoreApi): LaffittoThunk =>
  async dispatch => {
    const session = await api.chatwootSession();
    await dispatch(
      authActions.loginWithSso({ email: session.email, sso_auth_token: session.ssoAuthToken }),
    ).unwrap();

    const target = resolveAccountSwitch(session.accountId);
    if (target) switchAccount(dispatch, target);

    dispatch(tenantActivated({ tenantId: session.tenantId }));
  };

export const signIn =
  (
    credentials: { email: string; password: string },
    api: CoreApi = defaultCoreApi,
  ): LaffittoThunk<boolean> =>
  async (dispatch, getState) => {
    dispatch(sessionStarted('signingIn'));
    try {
      const login = await api.login(credentials.email.trim(), credentials.password);
      dispatch(coreSignedIn({ user: login.user, memberships: login.memberships }));

      const serviceTenants = login.memberships.filter(isServiceMembership);
      if (serviceTenants.length === 0) throw new LaffittoAccessError(NO_SERVICE_ACCESS);

      const activeIsService = serviceTenants.some(m => m.tenant_id === login.active_tenant_id);
      if (!activeIsService) {
        await api.switchTenant(serviceTenants[0].tenant_id);
      }

      await openChatwootSession(api)(dispatch, getState);
      return true;
    } catch (error) {
      dispatch(sessionFailed(describeSessionError(error)));
      return false;
    }
  };

export const switchTenant =
  (tenantId: string, api: CoreApi = defaultCoreApi): LaffittoThunk<boolean> =>
  async (dispatch, getState) => {
    if (getState().laffitto.activeTenantId === tenantId) return true;
    dispatch(sessionStarted('switchingTenant'));
    try {
      await api.switchTenant(tenantId);
      await openChatwootSession(api)(dispatch, getState);
      return true;
    } catch (error) {
      dispatch(sessionFailed(describeSessionError(error)));
      return false;
    }
  };

/** Encerra a sessão do Core. A do Chatwoot é encerrada pelo logout do Upstream. */
export const signOut =
  (api: CoreApi = defaultCoreApi): LaffittoThunk =>
  async (dispatch, getState) => {
    const pushToken = getState().settings?.pushToken;
    if (pushToken) {
      await api.unsubscribePush(pushToken).catch(() => undefined);
    }
    try {
      await api.logout();
    } catch {
      // Sair do app não depende do Core estar acessível.
    }
    dispatch(laffittoSignedOut());
  };
