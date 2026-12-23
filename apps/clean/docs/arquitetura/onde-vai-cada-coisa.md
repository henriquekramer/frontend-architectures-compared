# Onde vai cada coisa

Cada linha aponta um exemplo real neste repositório.

| Responsabilidade | Local | Exemplo |
|---|---|---|
| Tipo de domínio | `domain/*` | [product.ts](../../src/domain/catalog/product.ts) (`Product`) |
| Regra de negócio pura | `domain/*` | [totals.ts](../../src/domain/cart/totals.ts), [installments.ts](../../src/domain/catalog/installments.ts) |
| Regra de preço com várias etapas | `domain/pricing` | [price-cart.ts](../../src/domain/pricing/price-cart.ts) (`priceCart`) |
| Caso de uso | `application/*` | [find-coupon.ts](../../src/application/pricing/find-coupon.ts) |
| Porta de entrada | `application/*/use-cases.ts` | [pricing/use-cases.ts](../../src/application/pricing/use-cases.ts) (`PricingUseCases`) |
| Porta de saída | `application/*/ports.ts` | [cart/ports.ts](../../src/application/cart/ports.ts) (`CartRepository`) |
| Relógio | `application/shared` + `infrastructure/clock` | [clock.ts](../../src/application/shared/clock.ts), [system-clock.ts](../../src/infrastructure/clock/system-clock.ts) |
| Erro de aplicação | `application/*/errors.ts` | [pricing/errors.ts](../../src/application/pricing/errors.ts) (`CouponExpiredError`) |
| Cliente HTTP | `infrastructure/http` | [http-client.ts](../../src/infrastructure/http/http-client.ts) |
| DTO do backend | `infrastructure/*` | [product.dto.ts](../../src/infrastructure/catalog/product.dto.ts) (snake_case) |
| Mapper DTO → domínio | `infrastructure/*` | [product.mapper.ts](../../src/infrastructure/catalog/product.mapper.ts) |
| Adapter de repositório | `infrastructure/*` | [http-cart-repository.ts](../../src/infrastructure/cart/http-cart-repository.ts) |
| Persistência no navegador | `infrastructure/account` | [zustand-session-storage.ts](../../src/infrastructure/account/zustand-session-storage.ts) |
| Variáveis de ambiente | `infrastructure/config` | [env.ts](../../src/infrastructure/config/env.ts) |
| Montar e injetar dependências | `main/` | [compose.ts](../../src/main/compose.ts), [compose-checkout.ts](../../src/main/compose-checkout.ts) |
| Bootstrap e MSW | `main/` | [main.tsx](../../src/main/main.tsx) |
| Entregar os casos de uso ao React | `presentation/app` | [use-cases-context.tsx](../../src/presentation/app/use-cases-context.tsx) |
| Tabela de rotas | `presentation/app` | [router.tsx](../../src/presentation/app/router.tsx) |
| Constantes de URL | `presentation/app` | [paths.ts](../../src/presentation/app/paths.ts) (`paths.product(id)`) |
| Guard de rota | `presentation/account` | [RequireAuth.tsx](../../src/presentation/account/RequireAuth.tsx) |
| Layout | `presentation/app/layout` | [MainLayout.tsx](../../src/presentation/app/layout/MainLayout.tsx) |
| Instância e provider de lib | `presentation/app` | [query-client.ts](../../src/presentation/app/query-client.ts), [App.tsx](../../src/presentation/app/App.tsx) |
| Cache do servidor (query keys, hooks) | `presentation/*/queries.ts` | [cart/queries.ts](../../src/presentation/cart/queries.ts) (`useCart`, `cartKeys`) |
| Estado de tela | `presentation/*` | [applied-coupon-store.ts](../../src/presentation/cart/applied-coupon-store.ts) |
| Estado na URL | `presentation/catalog` | [filter-params.ts](../../src/presentation/catalog/filter-params.ts) |
| Validação de formulário | `presentation/account` | [login-schema.ts](../../src/presentation/account/login-schema.ts) |
| Mensagem de erro para a pessoa | `presentation/*/error-messages.ts` | [account/error-messages.ts](../../src/presentation/account/error-messages.ts) |
| UI kit | `presentation/ui` | [Button.tsx](../../src/presentation/ui/button/Button.tsx), [Input.tsx](../../src/presentation/ui/input/Input.tsx) |
| UI de domínio | `presentation/*` | [ProductCard.tsx](../../src/presentation/catalog/ProductCard.tsx), [CartSummary.tsx](../../src/presentation/cart/CartSummary.tsx) |
| Tokens, aplicar e trocar o tema | `presentation/ui/theme` | [tokens.css](../../src/presentation/ui/theme/tokens.css), [use-apply-theme.ts](../../src/presentation/ui/theme/use-apply-theme.ts), [ThemeToggle.tsx](../../src/presentation/ui/theme/ThemeToggle.tsx) |
| CSS global | `presentation/app/styles` | [global.css](../../src/presentation/app/styles/global.css) |
| Formatação | `presentation/ui/format` | [format-currency.ts](../../src/presentation/ui/format/format-currency.ts) |
| Fakes para testes | `test/fakes` (fora de `src`) | [in-memory-cart-repository.ts](../../test/fakes/in-memory-cart-repository.ts), [fixed-clock.ts](../../test/fakes/fixed-clock.ts) |
| Helper de teste | `test/` (fora de `src`) | [render-with-app.tsx](../../test/render-with-app.tsx) |
| Mocks do backend | `mocks/` (fora de `src`) | [handlers/coupons.ts](../../mocks/handlers/coupons.ts) |
| Config de ferramentas | raiz | `vite.config.ts`, `eslint.config.js`, `playwright.config.ts` |

## Heurística para decidir

Faça as perguntas nesta ordem:

1. É uma regra que valeria com outro framework e outro backend? → `domain`.
2. É uma operação que a tela pede e que orquestra regras e ports? → `application` (caso de uso). Precisa de algo de fora? → um port em `application/*/ports.ts`.
3. Fala com HTTP, storage, relógio ou ambiente? → `infrastructure`, implementando um port.
4. É tela, componente, hook de cache, estado de tela, URL ou validação de formulário? → `presentation`.
5. Liga adapters a casos de uso? → `main`.

Na dúvida entre `domain` e `presentation`, pergunte se a regra sobreviveria a trocar o React. Se sim, é domínio.
