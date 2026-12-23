# Onde vai cada coisa

Cada linha aponta um exemplo real neste repositório.

| Responsabilidade | Local | Exemplo |
|---|---|---|
| Tabela de rotas | `app/routes` | [router.tsx](../../src/app/routes/router.tsx) |
| Constantes de URL | `shared/routes` | [paths.ts](../../src/shared/routes/paths.ts) |
| Guard de rota | `app/routes` | [ProtectedRoute.tsx](../../src/app/routes/ProtectedRoute.tsx) |
| Layout | `app/layouts` | [MainLayout.tsx](../../src/app/layouts/MainLayout.tsx) |
| Cliente HTTP | `shared/api` | [http-client.ts](../../src/shared/api/http-client.ts) |
| Requisição de domínio | `entities/*/api` | [product.queries.ts](../../src/entities/product/api/product.queries.ts) |
| Requisição de uma ação | `features/*/api` | [add-to-cart.ts](../../src/features/checkout/add-to-cart/api/add-to-cart.ts) |
| Instância de lib | `shared/api` | [query-client.ts](../../src/shared/api/query-client.ts) |
| Provider de lib | `app/setup` | [QueryProvider.tsx](../../src/app/setup/QueryProvider.tsx) |
| Ligar infra a domínio (auth) | `app/setup` | [configure-api.ts](../../src/app/setup/configure-api.ts) |
| Variáveis de ambiente | `shared/config` | [env.ts](../../src/shared/config/env.ts) |
| UI kit | `shared/ui` | [Button.tsx](../../src/shared/ui/button/Button.tsx) |
| UI de domínio | `entities/*/ui` | [ProductCard.tsx](../../src/entities/product/ui/ProductCard.tsx) |
| UI de ação | `features/*/ui` | [AddToCartButton.tsx](../../src/features/checkout/add-to-cart/ui/AddToCartButton.tsx) |
| Tokens de tema | `shared/ui/theme` | [tokens.css](../../src/shared/ui/theme/tokens.css) |
| Aplicar o tema | `app/setup` | [ThemeProvider.tsx](../../src/app/setup/ThemeProvider.tsx) |
| Trocar o tema | `features/toggle-theme` | [theme-store.ts](../../src/features/toggle-theme/model/theme-store.ts) |
| CSS global | `app/styles` | [global.css](../../src/app/styles/global.css) |
| Tipo de domínio | `entities/*/model` | [types.ts](../../src/entities/product/model/types.ts) |
| DTO do backend | `entities/*/api` | [product.dto.ts](../../src/entities/product/api/product.dto.ts) |
| Mapper DTO → domínio | `entities/*/api` | [product.mapper.ts](../../src/entities/product/api/product.mapper.ts) |
| Erro/tipo genérico | `shared/api` | [api-error.ts](../../src/shared/api/api-error.ts) |
| Estado do cliente | `entities/*/model` | [session-store.ts](../../src/entities/user/model/session-store.ts) |
| Validação de formulário | `features/*/model` | [login-schema.ts](../../src/features/account/auth-by-email/model/login-schema.ts) |
| Regra de negócio pura | `entities/*/model` | [totals.ts](../../src/entities/cart/model/totals.ts), [rules.ts](../../src/entities/product/model/rules.ts) |
| Helper genérico | `shared/lib` | [format-currency.ts](../../src/shared/lib/format/format-currency.ts) |
| Import entre entidades | `entities/*/@x` | [@x/cart.ts](../../src/entities/product/@x/cart.ts) |
| Estado na URL | `features/*/model` | [search-param.ts](../../src/features/catalog/search-products/model/search-param.ts) |
| Mocks do backend | `mocks/` (fora de `src`) | [handlers](../../mocks/handlers/index.ts) |
| Helper de teste | `test/` (fora de `src`) | [render-with-app-context.tsx](../../test/render-with-app-context.tsx) |
| Config de ferramentas | raiz | `vite.config.ts`, `tsconfig.json`, `eslint.config.js`, `steiger.config.ts` |

## Heurística para decidir

Faça as perguntas nesta ordem:

1. Configura ou inicializa a aplicação inteira? → `app`
2. É uma tela associada a uma rota? → `pages`
3. É um bloco grande, que junta features e entidades e se repete em mais de uma tela? → `widgets`
4. É algo que o usuário **faz** (um verbo)? → `features`
5. É algo que o negócio **é** (um substantivo)? → `entities`
6. Serviria em qualquer projeto, sem saber nada do negócio? → `shared`

Na dúvida, deixe o código na page e extraia quando houver reuso real.
