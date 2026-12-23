# Onde vai cada coisa

Cada linha aponta um exemplo real neste repositório.

| Responsabilidade | Local | Exemplo |
|---|---|---|
| Junção das rotas | `app/routing` | [router.tsx](../../src/app/routing/router.tsx) |
| Rotas de um módulo | `modules/*/routes.tsx` | [catalog/routes.tsx](../../src/modules/catalog/routes.tsx) |
| Contrato de URLs | `shared/routes` | [paths.ts](../../src/shared/routes/paths.ts) |
| Guard de rota | `modules/account/components` | [RequireAuth.tsx](../../src/modules/account/components/RequireAuth.tsx) |
| Layout | `app/layout` | [MainLayout.tsx](../../src/app/layout/MainLayout.tsx) |
| Composição entre módulos | `app/layout` | [Header.tsx](../../src/app/layout/Header.tsx) |
| Página que não é de nenhum domínio | `app/pages` | [NotFoundPage.tsx](../../src/app/pages/NotFoundPage.tsx) |
| API pública de um módulo | `modules/*/index.ts` | [checkout/index.ts](../../src/modules/checkout/index.ts) |
| Grafo de dependências permitido | raiz | [eslint.config.js](../../eslint.config.js) (`moduleDependencies`) |
| Teste das regras de fronteira | raiz | [eslint.config.test.ts](../../eslint.config.test.ts) |
| Cliente HTTP | `shared/api` | [http-client.ts](../../src/shared/api/http-client.ts) |
| Ligar infraestrutura a domínio | `app/setup` | [configure-api.ts](../../src/app/setup/configure-api.ts) |
| Instância de lib | `shared/api` | [query-client.ts](../../src/shared/api/query-client.ts) |
| Provider de lib | `app/setup` | [QueryProvider.tsx](../../src/app/setup/QueryProvider.tsx) |
| Variáveis de ambiente | `shared/config` | [env.ts](../../src/shared/config/env.ts) |
| UI kit | `shared/ui` | [Button.tsx](../../src/shared/ui/button/Button.tsx) |
| Tema (tokens, preferência e botão) | `shared/theme` | [tokens.css](../../src/shared/theme/tokens.css), [theme-store.ts](../../src/shared/theme/theme-store.ts) |
| Aplicar o tema | `app/setup` | [ThemeProvider.tsx](../../src/app/setup/ThemeProvider.tsx) |
| CSS global | `app/styles` | [global.css](../../src/app/styles/global.css) |
| Página de um módulo | `modules/*/pages` | [CartPage.tsx](../../src/modules/checkout/pages/CartPage.tsx) |
| Componente privado de um módulo | `modules/*/components` | [ProductCard.tsx](../../src/modules/catalog/components/ProductCard.tsx) |
| Componente exportado para outro módulo | `modules/*/components` + `index.ts` | [AddToCartButton.tsx](../../src/modules/checkout/components/AddToCartButton.tsx) |
| Query | `modules/*/api` | [product.queries.ts](../../src/modules/catalog/api/product.queries.ts) |
| Mutation | `modules/*/api` | [cart.mutations.ts](../../src/modules/checkout/api/cart.mutations.ts) |
| DTO do backend | `modules/*/api` | [product.dto.ts](../../src/modules/catalog/api/product.dto.ts) |
| Mapper DTO → modelo do módulo | `modules/*/api` | [cart.mapper.ts](../../src/modules/checkout/api/cart.mapper.ts) |
| Tipo de domínio | `modules/*/model` | [catalog/model/types.ts](../../src/modules/catalog/model/types.ts), [checkout/model/types.ts](../../src/modules/checkout/model/types.ts) |
| Regra de negócio pura | `modules/*/model` | [totals.ts](../../src/modules/checkout/model/totals.ts), [installments.ts](../../src/modules/catalog/model/installments.ts) |
| Estado do cliente de um módulo | `modules/*/model` | [session-store.ts](../../src/modules/account/model/session-store.ts) |
| Comando exposto a outros módulos | `modules/*/model` + `index.ts` | [session.ts](../../src/modules/account/model/session.ts) (`endSession`) |
| Validação de formulário | `modules/*/model` | [login-schema.ts](../../src/modules/account/model/login-schema.ts) |
| Estado na URL | `modules/*/model` | [search-params.ts](../../src/modules/catalog/model/search-params.ts) |
| Helper genérico | `shared/lib` | [format-currency.ts](../../src/shared/lib/format/format-currency.ts) |
| Erro/tipo genérico | `shared/api` | [api-error.ts](../../src/shared/api/api-error.ts) |
| Mocks do backend | `mocks/` (fora de `src`) | [handlers](../../mocks/handlers/index.ts) |
| Helper de teste | `test/` (fora de `src`) | [render-with-app-context.tsx](../../test/render-with-app-context.tsx) |
| Teste E2E | `e2e/` | [cart.spec.ts](../../e2e/cart.spec.ts) |
| Config de ferramentas | raiz | `vite.config.ts`, `tsconfig.json`, `eslint.config.js`, `playwright.config.ts` |

## Heurística para decidir

Para o conceito de cada pasta dentro de um módulo, veja [anatomia de um módulo](anatomia-de-um-modulo.md).

Faça as perguntas nesta ordem:

1. É genérico, serviria em outro projeto sem saber nada do negócio? → `shared`
2. Pertence a um domínio? → o módulo dono. Dentro dele: é uma tela de rota? `pages/`. É UI? `components/`. Fala com o backend? `api/`. É regra, tipo ou estado? `model/`.
3. Junta peças de mais de um domínio, ou inicializa o app? → `app`
4. Outro módulo precisa? → exporte pelo `index.ts` do dono, se a aresta for permitida. Se a aresta criaria um ciclo, componha no shell ou use inversão de dependência.

Na dúvida, deixe o código privado no módulo e só exporte quando houver um consumidor real.
