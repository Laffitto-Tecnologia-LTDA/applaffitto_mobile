# App Staff Laffitto

Aplicativo que a equipe de um Tenant usa no telefone para atender hóspedes e operar o dia a dia: conversas, reservas, limpeza e o restante do painel Laffitto. Termos de domínio compartilhados com o Core (`applaffitto/CONTEXT.md`) mantêm o mesmo significado aqui.

## Pessoas e organização

**Tenant**:
Imobiliária ou anfitrião cliente da Laffitto; unidade de isolamento de dados e equipe.
_Avoid_: cliente, empresa, conta

**Membro**:
Pessoa da equipe de um Tenant, com um papel (admin, user ou limpeza).
_Avoid_: usuário, funcionário, operador

**Atendente**:
Membro com papel admin ou user, que pode ver e responder Conversas.
_Avoid_: agente (termo do Chatwoot), operador

## Atendimento

**Chatwoot Account**:
Espaço do Chatwoot que pertence a exatamente um Tenant e guarda suas Caixas e Conversas.
_Avoid_: conta, workspace

**Caixa**:
Canal de entrada de mensagens de um Tenant (WhatsApp, Stays, grupos).
_Avoid_: inbox, canal

**Conversa**:
Troca de mensagens entre hóspede e equipe dentro de uma Caixa.
_Avoid_: chat, ticket, atendimento

## Acesso

**Login Laffitto**:
A única identificação que o Membro informa: e-mail e senha da plataforma Laffitto.
_Avoid_: login Chatwoot, login SSO

**Sessão Chatwoot**:
Acesso ao Chatwoot obtido em nome do Membro a partir do Login Laffitto, sem senha própria do Chatwoot.
_Avoid_: login do agente

**Tenant ativo**:
O Tenant em que o Membro está operando agora; determina a Chatwoot Account mostrada.
_Avoid_: conta ativa, empresa selecionada

## Produto

**Upstream**:
O aplicativo móvel oficial do Chatwoot, do qual este aplicativo deriva.
_Avoid_: original, base, template

**Camada Laffitto**:
Tudo que este aplicativo acrescenta ao Upstream: marca, Login Laffitto e funcionalidades da plataforma Laffitto.
_Avoid_: customização, patch
