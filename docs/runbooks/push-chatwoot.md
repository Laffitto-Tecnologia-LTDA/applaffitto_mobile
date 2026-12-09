# Runbook: ligar o push do Chatwoot para o App Staff

Decisão: docs/adr/0003. Afeta a produção de `chat.letsbroker.pro` (laffitto-swarm). Execute numa janela combinada.

**Efeito colateral aceito:** o app oficial do Chatwoot deixa de receber push nesta instância.

## Pré-requisitos
- Service account do projeto Firebase `laffitto-mobile-staff` com permissão de envio FCM (papel *Firebase Cloud Messaging API Admin*). Pode ser a mesma que o Core usa.
- O JSON da chave fica fora de qualquer repositório.

## Passos
1. **Credenciais no Chatwoot** (Super Admin → Settings, ou `installation_configs`):
   - `FIREBASE_PROJECT_ID` = `laffitto-mobile-staff`
   - `FIREBASE_CREDENTIALS` = conteúdo do JSON da service account
2. **Desligar o relay da Chatwoot** nas três stacks (`chatwoot_admin`, `chatwoot_api`, `chatwoot_sidekiq`):
   `ENABLE_PUSH_RELAY_SERVER=false`.
   Depois, redeploy pelo Portainer ou `docker service update --env-add ENABLE_PUSH_RELAY_SERVER=false <serviço>`.
3. **Validar:**
   - entrar no App Staff;
   - atribuir uma conversa a si mesmo pelo painel;
   - a notificação deve chegar e abrir a conversa;
   - nos logs do sidekiq, nenhum erro `FCM`/`Firebase`.
4. **Core:** fazer o deploy do applaffitto PR #85, para que o `new_message` do Core não duplique no app.

## Reverter
`ENABLE_PUSH_RELAY_SERVER=true` e esvaziar `FIREBASE_PROJECT_ID`/`FIREBASE_CREDENTIALS`.
