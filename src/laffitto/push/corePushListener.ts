import { Platform } from 'react-native';
import { createListenerMiddleware } from '@reduxjs/toolkit';
import { settingsActions } from '@/store/settings/settingsActions';
import { coreApi } from '@/laffitto/core/coreApi';

/**
 * Push dividido (docs/adr/0003): o mesmo token FCM que o Upstream registra no
 * Chatwoot também é registrado no Core, que envia os eventos Laffitto
 * (reserva, limpeza, pagamento…). Só com sessão Laffitto ativa.
 */
export const corePushListenerMiddleware = createListenerMiddleware();

corePushListenerMiddleware.startListening({
  actionCreator: settingsActions.saveDeviceDetails.fulfilled,
  effect: async (action, listenerApi) => {
    const state = listenerApi.getState() as { laffitto?: { user: unknown } };
    if (!state.laffitto?.user) return;
    const platform = Platform.OS === 'ios' ? 'ios' : 'android';
    try {
      await coreApi.subscribePush(action.payload.fcmToken, platform);
    } catch {
      // Sem push do Core até o próximo registro; não bloqueia o app.
    }
  },
});
