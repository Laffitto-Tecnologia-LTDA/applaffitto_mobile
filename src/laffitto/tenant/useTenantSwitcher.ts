import { useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '@/hooks';
import type { Account } from '@/types/Account';
import { switchTenant } from '@/laffitto/session/laffittoSessionActions';
import {
  selectLaffitto,
  selectServiceMemberships,
} from '@/laffitto/session/laffittoSessionSelectors';

/**
 * Seletor único de Tenant (D19). Adapta os Tenants do Membro ao formato de "conta"
 * do sheet SwitchAccount do Upstream: ids sintéticos 1..n na ordem dos tenants.
 * `active` é falso quando não há sessão Laffitto (ex.: build de desenvolvimento
 * logado direto no Chatwoot); aí a troca de conta do Upstream continua valendo.
 */
export const useTenantSwitcher = () => {
  const dispatch = useAppDispatch();
  const { user, activeTenantId } = useAppSelector(selectLaffitto);
  const memberships = useAppSelector(selectServiceMemberships);

  return useMemo(() => {
    const accounts = memberships.map(
      (m, index) =>
        ({
          id: index + 1,
          name: m.tenant?.name ?? m.tenant_id,
          role: m.role === 'admin' ? 'administrator' : 'agent',
        }) as Account,
    );
    const activeIndex = memberships.findIndex(m => m.tenant_id === activeTenantId);
    const currentAccountId = activeIndex >= 0 ? activeIndex + 1 : undefined;

    return {
      active: !!user && memberships.length > 0,
      accounts,
      currentAccountId,
      activeName: activeIndex >= 0 ? accounts[activeIndex].name : '',
      change: async (syntheticId: number) => {
        const target = memberships[syntheticId - 1];
        if (!target) return false;
        return dispatch(switchTenant(target.tenant_id));
      },
    };
  }, [dispatch, memberships, user, activeTenantId]);
};
