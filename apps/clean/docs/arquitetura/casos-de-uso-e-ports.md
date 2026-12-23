# Casos de uso e ports

O contrato entre a apresentação e o centro é o tipo [`UseCases`](../../src/application/use-cases.ts): tudo o que a tela pode pedir. O contrato entre o centro e o mundo são os ports de cada grupo. Este documento lista os dois, com quem implementa cada port em produção e nos testes.

Mudar um `use-cases.ts` ou um `ports.ts` é mudar um contrato: quem usa (outra squad, a composition root, os fakes) precisa acompanhar.

## Catálogo (squad Catálogo)

Porta de entrada: [`CatalogUseCases`](../../src/application/catalog/use-cases.ts).

| Caso de uso | Faz além de repassar? | Arquivo |
|---|---|---|
| `listProducts(filter: ProductFilter): Promise<Product[]>` | não | [list-products.ts](../../src/application/catalog/list-products.ts) |
| `getProduct(id: string): Promise<Product \| null>` | não | [get-product.ts](../../src/application/catalog/get-product.ts) |
| `listCategories(): Promise<Category[]>` | não | [list-categories.ts](../../src/application/catalog/list-categories.ts) |

Porta de saída: [`ProductRepository`](../../src/application/catalog/ports.ts) (`list`, `findById`, `listCategories`).

| Implementação | Onde |
|---|---|
| `HttpProductRepository` (404 em `findById` vira `null`) | [http-product-repository.ts](../../src/infrastructure/catalog/http-product-repository.ts) |
| `InMemoryProductRepository` (testes) | [in-memory-product-repository.ts](../../test/fakes/in-memory-product-repository.ts) |

## Carrinho (squad Checkout)

Porta de entrada: [`CartUseCases`](../../src/application/cart/use-cases.ts).

| Caso de uso | Faz além de repassar? | Arquivo |
|---|---|---|
| `getCart(): Promise<Cart>` | não | [get-cart.ts](../../src/application/cart/get-cart.ts) |
| `addToCart(productId, quantity = 1): Promise<Cart>` | não | [add-to-cart.ts](../../src/application/cart/add-to-cart.ts) |
| `changeQuantity(productId, quantity): Promise<Cart>` | sim: recusa quantidade menor que 1 com `InvalidQuantityError`, sem chamar o servidor | [change-quantity.ts](../../src/application/cart/change-quantity.ts) |
| `removeFromCart(productId): Promise<Cart>` | não | [remove-from-cart.ts](../../src/application/cart/remove-from-cart.ts) |

Porta de saída: [`CartRepository`](../../src/application/cart/ports.ts) (`get`, `addItem`, `changeQuantity`, `removeItem`). Toda operação devolve o carrinho inteiro, já atualizado.

| Implementação | Onde |
|---|---|
| `HttpCartRepository` | [http-cart-repository.ts](../../src/infrastructure/cart/http-cart-repository.ts) |
| `InMemoryCartRepository` (testes) | [in-memory-cart-repository.ts](../../test/fakes/in-memory-cart-repository.ts) |

## Preço (squad Checkout)

Porta de entrada: [`PricingUseCases`](../../src/application/pricing/use-cases.ts).

| Caso de uso | Faz além de repassar? | Arquivo |
|---|---|---|
| `findCoupon(code): Promise<Coupon>` | sim: normaliza o código, lança `CouponNotFoundError` e, pelo relógio, `CouponExpiredError` | [find-coupon.ts](../../src/application/pricing/find-coupon.ts) |
| `priceCart({ cart, coupon }): CartPricing` | sim: chama a regra do domínio com o "agora" do `Clock`. É síncrono | [price-cart.ts](../../src/application/pricing/price-cart.ts) |
| `freeShippingHint({ cart, coupon, product }): FreeShippingHint` | sim: idem, para a dica da página do produto | [free-shipping-hint.ts](../../src/application/pricing/free-shipping-hint.ts) |

Portas de saída: [`CouponRepository`](../../src/application/pricing/ports.ts) (`findByCode`) e [`Clock`](../../src/application/shared/clock.ts) (`now`).

| Implementação | Onde |
|---|---|
| `HttpCouponRepository` (404 vira `null`; `expires_at` vira número no mapper) | [http-coupon-repository.ts](../../src/infrastructure/pricing/http-coupon-repository.ts) |
| `InMemoryCouponRepository` (testes) | [in-memory-coupon-repository.ts](../../test/fakes/in-memory-coupon-repository.ts) |
| `systemClock` | [system-clock.ts](../../src/infrastructure/clock/system-clock.ts) |
| `fixedClock(now)` (testes) | [fixed-clock.ts](../../test/fakes/fixed-clock.ts) |

A página do produto, que é do Catálogo, usa `pricing.freeShippingHint` pela porta de entrada ([`FreeShippingHint.tsx`](../../src/presentation/catalog/FreeShippingHint.tsx)). É o reuso entre squads pela aplicação, e não pela UI.

## Conta (squad Conta)

Porta de entrada: [`AccountUseCases`](../../src/application/account/use-cases.ts).

| Caso de uso | Faz além de repassar? | Arquivo |
|---|---|---|
| `login(credentials): Promise<Session>` | sim: autentica e grava a sessão | [login.ts](../../src/application/account/login.ts) |
| `endSession(): void` | não | [end-session.ts](../../src/application/account/end-session.ts) |
| `getSession(): Session \| null` | não | [session.ts](../../src/application/account/session.ts) |
| `subscribeSession(listener): () => void` | não | [session.ts](../../src/application/account/session.ts) |
| `getCurrentUser(): Promise<User>` | não | [get-current-user.ts](../../src/application/account/get-current-user.ts) |

Portas de saída, em [`ports.ts`](../../src/application/account/ports.ts):

| Port | Métodos | Produção | Testes |
|---|---|---|---|
| `AuthGateway` | `login(credentials)` | [`HttpAuthGateway`](../../src/infrastructure/account/http-auth-gateway.ts) (401 vira `InvalidCredentialsError`) | [`InMemoryAuthGateway`](../../test/fakes/in-memory-auth-gateway.ts) |
| `UserRepository` | `getCurrent()` | [`HttpUserRepository`](../../src/infrastructure/account/http-user-repository.ts) | [`InMemoryUserRepository`](../../test/fakes/in-memory-user-repository.ts) |
| `SessionStorage` | `get`, `save`, `clear`, `subscribe` | [`ZustandSessionStorage`](../../src/infrastructure/account/zustand-session-storage.ts) | [`InMemorySessionStorage`](../../test/fakes/in-memory-session-storage.ts) |

## Os repasses

Dos 15 casos de uso, **10 só repassam a chamada** para um port: os 3 do catálogo, 3 dos 4 do carrinho e 4 dos 5 da conta (`endSession`, `getSession`, `subscribeSession`, `getCurrentUser`). Eles existem mesmo assim por dois motivos:

- **A apresentação só conhece a porta de entrada.** Se a tela chamasse o repositório direto, dependeria da infraestrutura, e a regra de dependência cairia.
- **Um lugar para a regra quando ela aparecer.** Se o catálogo ganhar "esconder produtos fora de estoque para quem não está logado", a regra entra em `listProducts`, e nenhuma tela muda.

É o custo mais visível do Clean neste escopo, e está registrado em [pontos fortes e fracos](pontos-fortes-e-fracos.md).

## Quem monta tudo

A composition root liga cada caso de uso aos adapters de produção:

| Arquivo | Dono | Monta |
|---|---|---|
| [compose.ts](../../src/main/compose.ts) | Plataforma | cliente HTTP, sessão, relógio; junta os grupos |
| [compose-catalog.ts](../../src/main/compose-catalog.ts) | Catálogo | `catalog` |
| [compose-checkout.ts](../../src/main/compose-checkout.ts) | Checkout | `cart` e `pricing` |
| [compose-account.ts](../../src/main/compose-account.ts) | Conta | `account` |

Nos testes, [`createInMemoryUseCases`](../../test/fakes/create-in-memory-use-cases.ts) monta os mesmos casos de uso sobre os fakes, e [`createTestUseCases`](../../test/render-with-app.tsx) usa o `compose()` real sobre o MSW, com relógio fixo e sessão em memória.
