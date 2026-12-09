# Fork do app móvel do Chatwoot substitui o app Flutter

O App Staff é um fork de `chatwoot/chatwoot-mobile-app` (MIT, Expo/React Native), e não uma evolução de `applaffitto_flutter`. Conversas em tempo real (lista, thread, anexos, áudio, labels, atribuição, notas privadas) são a parte mais cara de construir, e o Upstream já as entrega prontas e mantidas. O app Flutter estava só no teste interno da Play e tinha visual considerado fraco.

Este ADR substitui a ADR 0002 do `applaffitto_flutter` ("referências sem fork"). Ela rejeitava fork por receio de licenças copyleft, receio que não se aplica: o Upstream é MIT. O app novo herda o package `pro.laffitto.staff` e o projeto Firebase `laffitto-mobile-staff`, e é publicado como atualização do mesmo app na Play.

## Consequences

- Do Upstream mantêm-se Caixas e Conversas. Chamadas de voz, Captain/Copilot, Sentry, widget de suporte e analytics ficam desligados.
- As funcionalidades Laffitto (reservas, limpeza etc.) são reescritas em React Native. O Flutter serve como referência funcional, não visual.
