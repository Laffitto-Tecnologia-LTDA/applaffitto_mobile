/** Contratos do Core Laffitto (applaffitto/web) consumidos pelo App Staff. */

export type TenantRole = 'admin' | 'user' | 'limpeza';

export interface TenantSummary {
  id: string;
  slug: string;
  name: string;
  status: 'active' | 'suspended';
}

export interface Membership {
  id: string;
  tenant_id: string;
  role: TenantRole;
  is_default: boolean;
  tenant: TenantSummary | null;
}

export interface CoreUser {
  id: string;
  email: string;
  full_name: string | null;
}

/** POST /api/auth/login */
export interface LoginResponse {
  success: true;
  user: CoreUser;
  redirect_to: string;
  active_tenant_id: string | null;
  memberships: Membership[];
}

/** GET /api/tenants/mine */
export interface TenantsMineResponse {
  active_tenant_id: string | null;
  memberships: Membership[];
  is_platform_admin: boolean;
}

/** POST /api/mobile/chatwoot-session (applaffitto PR #84) */
export interface ChatwootSessionResponse {
  chatwootUrl: string;
  accountId: number;
  email: string;
  ssoAuthToken: string;
  tenantId: string;
  tenantRole: TenantRole;
}
