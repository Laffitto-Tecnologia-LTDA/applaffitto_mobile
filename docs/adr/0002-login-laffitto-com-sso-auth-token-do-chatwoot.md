# Login Laffitto com troca de sso_auth_token no Chatwoot

O Membro só tem Login Laffitto (Supabase, no Core). O usuário Chatwoot dele existe, criado pela Platform API, mas não tem senha conhecida. O app faz login no Core. Uma rota do Core (`POST /api/mobile/chatwoot-session`) gera, pela Platform API (`/users/{id}/login`), um `sso_auth_token` de uso único. O app troca esse token em `POST auth/sign_in {email, sso_auth_token}` no Chatwoot e recebe uma sessão devise nativa. Assim todo o código de dados e tempo real do Upstream funciona sem mudança.

## Considered Options

- **Senha Chatwoot para cada Membro**: rejeitada; exige dois logins e gestão de senhas paralelas.
- **Proxy de tudo pelo Core (`/api/messaging/*`)**: rejeitada; obrigaria reescrever a camada de dados do Upstream, o que anula a vantagem do fork.

## Consequences

- Membros com papel limpeza não obtêm Sessão Chatwoot (a rota responde 403), e o app esconde Conversas para eles.
- A sessão Chatwoot expirada é renovada em silêncio enquanto a sessão do Core for válida.
- Comportamento verificado em `DeviseOverrides::SessionsController` do Chatwoot 4.11.1.
