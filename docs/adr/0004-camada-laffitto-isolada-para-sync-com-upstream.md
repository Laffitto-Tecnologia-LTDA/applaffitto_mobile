# Camada Laffitto isolada para manter o sync com o Upstream

O Upstream lança várias versões por mês. Para que os merges continuem baratos, a Camada Laffitto fica concentrada em `src/config/brand.ts` (marca, URLs, flags), `src/laffitto/` (login, tenant, funcionalidades Laffitto) e plugins `with-laffitto-*.js`. Os arquivos do Upstream recebem só pontos de leitura mínimos. As telas herdadas de Caixas e Conversas são re-tematizadas por tokens, não redesenhadas. As traduções pt-BR ficam só no fork, aceitando conflitos em `src/i18n/pt_BR.json` a cada sync.
