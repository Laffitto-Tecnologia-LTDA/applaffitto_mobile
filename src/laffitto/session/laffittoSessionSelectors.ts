import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '@/store';
import type { Membership } from '@/laffitto/core/types';

export const selectLaffitto = (state: RootState) => state.laffitto;

export const selectLaffittoStatus = createSelector(selectLaffitto, s => s.status);
export const selectLaffittoError = createSelector(selectLaffitto, s => s.error);
export const selectMemberships = createSelector(selectLaffitto, s => s.memberships);

/** Tenants em que o Membro pode atender (papel limpeza fica de fora até a onda 2). */
export const selectServiceMemberships = createSelector(selectMemberships, memberships =>
  memberships.filter((m: Membership) => m.role !== 'limpeza' && m.tenant?.status !== 'suspended'),
);

export const selectActiveMembership = createSelector(
  selectLaffitto,
  s => s.memberships.find(m => m.tenant_id === s.activeTenantId) ?? null,
);
