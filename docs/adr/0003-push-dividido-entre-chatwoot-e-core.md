# Push dividido entre Chatwoot e Core

Notificações de Conversa vêm do próprio Chatwoot (FCM, com `FIREBASE_PROJECT_ID`/`FIREBASE_CREDENTIALS` do projeto `laffitto-mobile-staff` e `ENABLE_PUSH_RELAY_SERVER=false`), porque o Upstream já sabe registrar o dispositivo e abrir a Conversa ao tocar. Eventos da plataforma Laffitto (reserva nova, limpeza, automações, billing) continuam vindo do Core. O mesmo token FCM é registrado nos dois. O evento `new_message` do Core é desligado para não duplicar notificações.

## Consequences

- O app oficial do Chatwoot deixa de receber push na instância `chat.letsbroker.pro`, porque o relay da Chatwoot é desligado. Isso foi aceito.
