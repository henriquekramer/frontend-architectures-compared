# ADR 0002: cada contexto com o seu próprio modelo

- **Status:** aceito
- **Data:** 2026-09-28

## Contexto

O catálogo e o carrinho falam de "produto", e o backend manda o produto completo dentro de cada item do `CartDto`. Se o carrinho importasse o `Product` do catálogo, surgiria a aresta `checkout → catalog`, que fecharia um ciclo com `catalog → checkout` (o card do catálogo usa o botão do carrinho). Além disso, o carrinho ficaria acoplado a campos que não usa: descrição, categoria e a regra de parcelamento.

## Decisão

Cada módulo modela o conceito do seu jeito:

- `catalog` tem `Product` (`id`, `name`, `description`, `priceInCents`, `imageUrl`, `categoryId`), com `ProductDto` e `toProduct`.
- `checkout` tem `CartProduct` (`id`, `name`, `priceInCents`, `imageUrl`), com DTO e mapper próprios. O `CartDto` declara só os campos do produto que o carrinho usa.

Compartilhar um modelo entre módulos (*shared kernel*) é exceção e exige um novo ADR, com o acordo das squads donas.

## Consequências

- A duplicação de um tipo pequeno e de um mapper é visível e intencional.
- Uma mudança no produto do catálogo não afeta o carrinho.
- Se o backend mudar o formato do produto, os dois mappers mudam. É o custo aceito.
- O teste do mapper do checkout ([`cart.mapper.test.ts`](../../src/modules/checkout/api/cart.mapper.test.ts)) garante que ele descarta os campos que não usa.
