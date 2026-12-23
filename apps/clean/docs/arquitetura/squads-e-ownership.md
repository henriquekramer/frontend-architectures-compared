# Squads e ownership

## Quem é dono do quê

Com as camadas no topo, cada domínio aparece como subpasta em cada camada. O código de uma squad fica espalhado por até 5 pastas:

| Squad | `domain/` | `application/` | `infrastructure/` | `presentation/` | `main/` |
|---|---|---|---|---|---|
| Catálogo | `catalog` | `catalog` | `catalog` | `catalog` | `compose-catalog.ts` |
| Checkout | `cart`, `pricing` | `cart`, `pricing` | `cart`, `pricing` | `cart` | `compose-checkout.ts` |
| Conta | `account` | `account` | `account` | `account` | `compose-account.ts` |
| Plataforma | `shared` | `shared`, `use-cases.ts` | `http`, `clock`, `config` | `app`, `ui` | `main.tsx`, `compose.ts` |

A Plataforma também é dona de `mocks/`, `test/`, `e2e/`, `public/`, das configs da raiz, de `.github/` e de `docs/`.

## Como ler o CODEOWNERS

O mapeamento está em [`.github/CODEOWNERS`](../../.github/CODEOWNERS). No CODEOWNERS, a última regra que casa com o caminho vence. Por isso a Plataforma é a dona padrão (`*`), e as regras das squads vêm depois, com uma linha por pasta: 5 linhas para o Catálogo e para a Conta, 8 para o Checkout. No monolito modular, cada squad cabe em 2 linhas (o módulo e o `index.ts`); na versão em FSD, em 3 ou 4 (os grupos de cada camada).

Para o review do dono ser obrigatório, é preciso ativar a branch protection "Require review from Code Owners" no GitHub. Aqui o arquivo é ilustrativo, com times fictícios (`@clean-mini-loja/...`).

## Onde as squads se encontram

```mermaid
flowchart LR
  subgraph Plataforma
    header[presentation/app/layout/Header]
    compose[main/compose.ts]
  end
  subgraph Catálogo
    card[presentation/catalog/ProductCard]
    details[presentation/catalog/ProductDetailsPage]
    hint[presentation/catalog/FreeShippingHint]
    search[presentation/catalog/SearchBox]
    product[domain/catalog]
  end
  subgraph Checkout
    add[presentation/cart/AddToCartButton]
    cartHooks[presentation/cart/queries + applied-coupon-store]
    badge[presentation/cart/CartBadge]
    pricing[application/pricing]
    cart[domain/cart + domain/pricing]
  end
  subgraph Conta
    menu[presentation/account/UserMenu]
    session[application/account + infrastructure/account]
  end

  card --> add
  details --> add
  hint --> cartHooks
  hint --> pricing
  card -- "PromotionBadge → promotionFor" --> cart
  cart --> product
  header --> search
  header --> badge
  header --> menu
  compose --> session
```

| Ponto de contato | O que significa na prática |
|---|---|
| `domain/cart` usa `Product` de `domain/catalog` | o carrinho depende do modelo do Catálogo. Mudar `Product` é mudar o carrinho. |
| `infrastructure/cart` usa `ProductDto` e `toProduct` de `infrastructure/catalog` | o carrinho reusa o DTO e o mapper do Catálogo, porque o backend manda o produto completo em cada item. Mudar o mapper do produto é mudar o carrinho. |
| `domain/pricing` usa `Cart` e `categoryId` | as regras de preço (Checkout) dependem do carrinho e das categorias (Catálogo). |
| `presentation/catalog` usa `AddToCartButton`, `useCart()` e o cupom aplicado de `presentation/cart` | o card, o detalhe e a dica de frete do Catálogo dependem da UI e dos hooks do Checkout. |
| `presentation/catalog` chama `pricing.freeShippingHint` | o Catálogo usa um caso de uso do Checkout pela porta de entrada. |
| `presentation/catalog` usa `promotionFor` de `domain/pricing` | o selo "Leve 3, pague 2" é regra do Checkout, desenhada pelo Catálogo. |
| `presentation/app/layout/Header` compõe as 3 squads | por isso o header é da Plataforma. |
| `main/compose.ts` liga o cliente HTTP à sessão da Conta | uma mudança na sessão pode afetar o bootstrap. |

## O custo

- **Uma feature atravessa 4 camadas.** "Adicionar favoritos" mexe em `domain`, `application`, `infrastructure`, `presentation` e `main`: pastas distantes umas das outras, num PR que várias regras do CODEOWNERS atingem.
- **Nenhuma fronteira entre domínios no lint.** O lint garante as camadas, mas não impede `presentation/account` de importar qualquer coisa de `presentation/cart` ([ADR 0004](../adr/0004-imports-livres-entre-dominios.md)). Um import novo de outra squad só aparece no review. O monolito modular resolve isso com um grafo de módulos declarado.
- **Arquivos compartilhados por todos.** [`application/use-cases.ts`](../../src/application/use-cases.ts) e [`main/compose.ts`](../../src/main/compose.ts) mudam quando qualquer squad cria um grupo novo. A divisão em `compose-*.ts` por squad reduz esse gargalo, mas não o elimina.

## Regras de convivência sugeridas

1. **Mudar um `use-cases.ts` ou um `ports.ts` é mudar um contrato.** Quem consome (outra squad, a composition root, os fakes de `test/`) precisa acompanhar no mesmo PR.
2. **`compose.ts`, `application/use-cases.ts`, `presentation/app` e `presentation/ui` passam pela Plataforma.** É onde as squads se encontram.
3. **Imports entre domínios aparecem no review.** Sem regra de lint para isso, a pessoa revisora pergunta: "esta dependência entre squads é intencional?".
4. **O lint não é opcional.** O CI bloqueia o PR, e comentários `eslint-disable` não valem nos arquivos de `src/`.
