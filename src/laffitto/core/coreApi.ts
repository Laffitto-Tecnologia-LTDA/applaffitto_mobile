import { brand } from '@/config/brand';
import type { ChatwootSessionResponse, LoginResponse, TenantsMineResponse } from './types';

/**
 * Cliente do Core Laffitto. A sessão é o cookie Supabase SSR do Core, guardado pelo
 * cookie store nativo do React Native (`credentials: 'include'`).
 */
export class CoreApiError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = 'CoreApiError';
    this.status = status;
    this.code = code;
  }

  get isUnauthorized() {
    return this.status === 401;
  }

  /** Papel sem acesso a Conversas (limpeza): 403 chatwoot_sso_forbidden. */
  get isConversationsForbidden() {
    return this.status === 403 && this.code === 'chatwoot_sso_forbidden';
  }
}

type FetchLike = typeof fetch;

export const createCoreApi = (baseUrl: string = brand.coreApiUrl, fetchImpl: FetchLike = fetch) => {
  const request = async <T>(path: string, init: { method?: string; body?: unknown } = {}) => {
    let response: Response;
    try {
      response = await fetchImpl(`${baseUrl.replace(/\/+$/, '')}${path}`, {
        method: init.method ?? 'GET',
        credentials: 'include',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: init.body === undefined ? undefined : JSON.stringify(init.body),
      });
    } catch {
      throw new CoreApiError(0, 'Sem conexão com a Laffitto');
    }

    const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;
    if (!response.ok) {
      const message =
        (typeof payload.error === 'string' && payload.error) ||
        (typeof payload.message === 'string' && payload.message) ||
        `Erro ${response.status}`;
      const code = typeof payload.code === 'string' ? payload.code : undefined;
      throw new CoreApiError(response.status, message, code);
    }
    return payload as T;
  };

  return {
    login: (email: string, password: string) =>
      request<LoginResponse>('/auth/login', { method: 'POST', body: { email, password } }),
    tenantsMine: () => request<TenantsMineResponse>('/tenants/mine'),
    switchTenant: (tenantId: string) =>
      request<{ ok: true }>('/tenants/switch', { method: 'POST', body: { tenant_id: tenantId } }),
    chatwootSession: () =>
      request<ChatwootSessionResponse>('/mobile/chatwoot-session', { method: 'POST' }),
    logout: () => request<unknown>('/auth/logout', { method: 'POST' }),
    subscribePush: (token: string, platform: 'android' | 'ios') =>
      request<unknown>('/push/subscriptions', { method: 'POST', body: { token, platform } }),
    unsubscribePush: (token: string) =>
      request<unknown>('/push/subscriptions', { method: 'DELETE', body: { token } }),
    forgotPassword: (email: string) =>
      request<{ success: true; message: string }>('/auth/forgot-password', {
        method: 'POST',
        body: { email },
      }),
  };
};

export type CoreApi = ReturnType<typeof createCoreApi>;

export const coreApi = createCoreApi();
