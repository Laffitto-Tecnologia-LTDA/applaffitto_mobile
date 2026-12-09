import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CoreUser, Membership } from '@/laffitto/core/types';

/**
 * Estado da Camada Laffitto: Membro logado no Core, seus Tenants e o Tenant ativo.
 * A Sessão Chatwoot fica no slice `auth` do Upstream.
 */
export interface LaffittoSessionState {
  user: CoreUser | null;
  memberships: Membership[];
  activeTenantId: string | null;
  status: 'idle' | 'signingIn' | 'switchingTenant';
  error: string | null;
}

export const initialLaffittoSessionState: LaffittoSessionState = {
  user: null,
  memberships: [],
  activeTenantId: null,
  status: 'idle',
  error: null,
};

const laffittoSessionSlice = createSlice({
  name: 'laffitto',
  initialState: initialLaffittoSessionState,
  reducers: {
    sessionStarted: (state, action: PayloadAction<'signingIn' | 'switchingTenant'>) => {
      state.status = action.payload;
      state.error = null;
    },
    sessionFailed: (state, action: PayloadAction<string>) => {
      state.status = 'idle';
      state.error = action.payload;
    },
    coreSignedIn: (state, action: PayloadAction<{ user: CoreUser; memberships: Membership[] }>) => {
      state.user = action.payload.user;
      state.memberships = action.payload.memberships;
    },
    tenantActivated: (
      state,
      action: PayloadAction<{ tenantId: string; memberships?: Membership[] }>,
    ) => {
      state.activeTenantId = action.payload.tenantId;
      if (action.payload.memberships) state.memberships = action.payload.memberships;
      state.status = 'idle';
      state.error = null;
    },
    clearLaffittoError: state => {
      state.error = null;
    },
    laffittoSignedOut: () => initialLaffittoSessionState,
  },
});

export const {
  sessionStarted,
  sessionFailed,
  coreSignedIn,
  tenantActivated,
  clearLaffittoError,
  laffittoSignedOut,
} = laffittoSessionSlice.actions;

export default laffittoSessionSlice.reducer;
