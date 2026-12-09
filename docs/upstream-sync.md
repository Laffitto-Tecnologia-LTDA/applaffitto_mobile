# Sincronização com o Upstream

Remotes: `origin` = `Laffitto-Tecnologia-LTDA/applaffitto_mobile`, `upstream` = `chatwoot/chatwoot-mobile-app`.
Branches: `develop` espelha o Upstream; `laffitto/main` é a branch do App Staff.

1. `git fetch upstream --tags`
2. Ler o changelog da tag (`git log vATUAL..vNOVA --oneline`) e avaliar se ela traz algo relevante para Caixas e Conversas.
3. `git checkout laffitto/main && git merge vNOVA`
4. Conflitos esperados: `app.config.ts`, navegação raiz, `src/i18n/pt_BR.json`, `src/theme/`. A Camada Laffitto vence nos pontos de marca; o Upstream vence no resto.
5. `pnpm install && pnpm lint && pnpm test`
6. Smoke no emulador Android: login, troca de tenant, Conversa com envio e recebimento, push.
7. Atualizar `develop`: `git push origin upstream/develop:develop`.
