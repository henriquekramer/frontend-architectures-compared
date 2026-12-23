# ADR 0002: casos de uso como funções, com o TanStack Query só na presentation

- **Status:** aceito
- **Data:** 2026-09-30

## Contexto

O TanStack Query tende a se espalhar: quem faz a requisição costuma definir também a query key, o cache e a invalidação. No Clean, é preciso decidir se o cache do servidor é assunto do centro ou da borda.

## Decisão

- Um caso de uso é uma **função-fábrica** `(deps) => (input) => output`, sem classe ([`add-to-cart.ts`](../../src/application/cart/add-to-cart.ts)). Ele devolve uma `Promise` (ou um valor, quando só aplica regra do domínio) e não conhece React nem cache.
- O TanStack Query fica **só na presentation**, como cache de quem chama os casos de uso ([`presentation/cart/queries.ts`](../../src/presentation/cart/queries.ts)). São decisões de tela:
  - as query keys e o `staleTime`;
  - gravar no cache o carrinho retornado;
  - a fila das mutations do carrinho (`scope`);
  - cancelar um GET do carrinho em andamento no início de cada mutation, para que a resposta velha não sobrescreva a nova.
- O preço do carrinho é um caso de uso **síncrono** (`pricing.priceCart`), recalculado com o carrinho do cache e o cupom aplicado sempre que um dos dois muda (`useMemo`).

Alternativas descartadas:

- **Um port de cache na aplicação** (`CartStateStore` implementado com o TanStack Query): abstração artificial sobre uma biblioteca que já é uma abstração, e que esconderia `staleTime`, suspense e estados de carregamento.
- **Os hooks do Query como casos de uso**: a aplicação importaria React e a biblioteca de cache, e a regra de dependência cairia. Ficaria igual ao que o FSD faz.

## Consequências

- O centro é testável sem React e sem cache; trocar o TanStack Query não toca a aplicação.
- Cada operação tem dois nomes, `addToCart` (caso de uso) e `useAddToCart` (hook). Nos casos simples, o hook é quase um repasse.
