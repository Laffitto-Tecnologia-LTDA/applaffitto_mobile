import { CoreApiError, type CoreApi } from '@/laffitto/core/coreApi';
import type { Membership } from '@/laffitto/core/types';
import { describeSessionError, signIn, signOut, switchTenant } from '../laffittoSessionActions';
import reducer, { initialLaffittoSessionState } from '../laffittoSessionSlice';

const mockLoginWithSso = jest.fn();
jest.mock('@/store/auth/authActions', () => ({
  authActions: {
    loginWithSso: (payload: unknown) => () => ({
      unwrap: () => mockLoginWithSso(payload),
    }),
  },
}));

const mockSwitchAccount = jest.fn();
const mockResolveAccountSwitch = jest.fn();
jest.mock('@/utils/accountUtils', () => ({
  switchAccount: (...args: unknown[]) => mockSwitchAccount(...args),
  resolveAccountSwitch: (...args: unknown[]) => mockResolveAccountSwitch(...args),
}));

const membership = (tenantId: string, role: Membership['role']): Membership => ({
  id: `m-${tenantId}`,
  tenant_id: tenantId,
  role,
  is_default: false,
  tenant: { id: tenantId, slug: tenantId, name: `Tenant ${tenantId}`, status: 'active' },
});

const fakeApi = (overrides: Partial<CoreApi> = {}): CoreApi => ({
  login: jest.fn().mockResolvedValue({
    success: true,
    user: { id: 'u1', email: 'a@b.com', full_name: 'Ana' },
    redirect_to: '/app',
    active_tenant_id: 't1',
    memberships: [membership('t1', 'user')],
  }),
  tenantsMine: jest.fn(),
  switchTenant: jest.fn().mockResolvedValue({ ok: true }),
  chatwootSession: jest.fn().mockResolvedValue({
    chatwootUrl: 'https://chat.test',
    accountId: 9,
    email: 'a@b.com',
    ssoAuthToken: 'sso-1',
    tenantId: 't1',
    tenantRole: 'user',
  }),
  logout: jest.fn().mockResolvedValue({}),
  forgotPassword: jest.fn(),
  subscribePush: jest.fn().mockResolvedValue({}),
  unsubscribePush: jest.fn().mockResolvedValue({}),
  ...overrides,
});

/** Store mínimo: só a fatia laffitto é real; thunks do Upstream são simulados. */
const makeStore = () => {
  let state = { laffitto: initialLaffittoSessionState };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const dispatch: jest.Mock = jest.fn((action: unknown): any => {
    if (typeof action === 'function') return action(dispatch, () => state);
    state = { laffitto: reducer(state.laffitto, action as never) };
    return action;
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return { dispatch: dispatch as any, getState: () => state as any };
};

beforeEach(() => {
  mockLoginWithSso.mockReset().mockResolvedValue({});
  mockSwitchAccount.mockReset();
  mockResolveAccountSwitch.mockReset().mockReturnValue(9);
});

describe('signIn', () => {
  it('faz login no Core, abre a Sessão Chatwoot e ativa a conta do tenant', async () => {
    const api = fakeApi();
    const store = makeStore();

    const ok = await signIn({ email: ' a@b.com ', password: 'x' }, api)(
      store.dispatch,
      store.getState,
    );

    expect(ok).toBe(true);
    expect(api.login).toHaveBeenCalledWith('a@b.com', 'x');
    expect(api.switchTenant).not.toHaveBeenCalled();
    expect(mockLoginWithSso).toHaveBeenCalledWith({ email: 'a@b.com', sso_auth_token: 'sso-1' });
    expect(mockResolveAccountSwitch).toHaveBeenCalledWith(9);
    expect(mockSwitchAccount).toHaveBeenCalledWith(store.dispatch, 9);
    expect(store.getState().laffitto).toMatchObject({
      activeTenantId: 't1',
      status: 'idle',
      error: null,
      user: { email: 'a@b.com' },
    });
  });

  it('ativa um tenant de atendimento quando o padrão é de limpeza', async () => {
    const api = fakeApi({
      login: jest.fn().mockResolvedValue({
        success: true,
        user: { id: 'u1', email: 'a@b.com', full_name: null },
        redirect_to: '/app',
        active_tenant_id: 't1',
        memberships: [membership('t1', 'limpeza'), membership('t2', 'admin')],
      }),
    });
    const store = makeStore();

    await signIn({ email: 'a@b.com', password: 'x' }, api)(store.dispatch, store.getState);

    expect(api.switchTenant).toHaveBeenCalledWith('t2');
  });

  it('recusa quem só tem papel limpeza, sem abrir sessão no Chatwoot', async () => {
    const api = fakeApi({
      login: jest.fn().mockResolvedValue({
        success: true,
        user: { id: 'u1', email: 'a@b.com', full_name: null },
        redirect_to: '/app',
        active_tenant_id: 't1',
        memberships: [membership('t1', 'limpeza')],
      }),
    });
    const store = makeStore();

    const ok = await signIn({ email: 'a@b.com', password: 'x' }, api)(
      store.dispatch,
      store.getState,
    );

    expect(ok).toBe(false);
    expect(api.chatwootSession).not.toHaveBeenCalled();
    expect(store.getState().laffitto.error).toBe(
      'Seu perfil ainda não tem acesso às conversas pelo app.',
    );
  });

  it('mostra credenciais inválidas em pt-BR', async () => {
    const api = fakeApi({
      login: jest.fn().mockRejectedValue(new CoreApiError(401, 'Credenciais inválidas')),
    });
    const store = makeStore();

    await signIn({ email: 'a@b.com', password: 'errada' }, api)(store.dispatch, store.getState);

    expect(store.getState().laffitto).toMatchObject({
      status: 'idle',
      error: 'E-mail ou senha incorretos.',
    });
  });
});

describe('switchTenant', () => {
  it('troca no Core e reabre a Sessão Chatwoot', async () => {
    const api = fakeApi({
      chatwootSession: jest.fn().mockResolvedValue({
        chatwootUrl: 'https://chat.test',
        accountId: 12,
        email: 'a@b.com',
        ssoAuthToken: 'sso-2',
        tenantId: 't2',
        tenantRole: 'admin',
      }),
    });
    mockResolveAccountSwitch.mockReturnValue(12);
    const store = makeStore();

    const ok = await switchTenant('t2', api)(store.dispatch, store.getState);

    expect(ok).toBe(true);
    expect(api.switchTenant).toHaveBeenCalledWith('t2');
    expect(mockSwitchAccount).toHaveBeenCalledWith(store.dispatch, 12);
    expect(store.getState().laffitto.activeTenantId).toBe('t2');
  });

  it('não faz nada se o tenant já está ativo', async () => {
    const api = fakeApi();
    const store = makeStore();
    await signIn({ email: 'a@b.com', password: 'x' }, api)(store.dispatch, store.getState);

    await switchTenant('t1', api)(store.dispatch, store.getState);

    expect(api.switchTenant).not.toHaveBeenCalled();
  });
});

describe('signOut', () => {
  it('limpa a sessão Laffitto mesmo sem conexão com o Core', async () => {
    const api = fakeApi({ logout: jest.fn().mockRejectedValue(new CoreApiError(0, 'offline')) });
    const store = makeStore();
    await signIn({ email: 'a@b.com', password: 'x' }, api)(store.dispatch, store.getState);

    await signOut(api)(store.dispatch, store.getState);

    expect(store.getState().laffitto).toEqual(initialLaffittoSessionState);
  });
});

describe('signOut com push', () => {
  it('cancela no Core a inscrição de push do aparelho', async () => {
    const api = fakeApi();
    const store = makeStore();
    const getState = () => ({ ...store.getState(), settings: { pushToken: 'fcm-1' } });

    await signOut(api)(store.dispatch, getState);

    expect(api.unsubscribePush).toHaveBeenCalledWith('fcm-1');
    expect(api.logout).toHaveBeenCalled();
  });
});

describe('describeSessionError', () => {
  it('trata falta de conexão', () => {
    expect(describeSessionError(new CoreApiError(0, 'x'))).toMatch(/Sem conexão/);
  });
});
