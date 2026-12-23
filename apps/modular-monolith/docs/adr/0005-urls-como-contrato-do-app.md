# ADR 0005: URLs como contrato do app

- **Status:** aceito
- **Data:** 2026-09-28

## Contexto

O item do carrinho tem um link para a página do produto, e a página do produto, o 404 e o carrinho vazio têm links para o catálogo. Se cada módulo exportasse as próprias URLs, o carrinho dependeria do catálogo, e isso fecharia um ciclo com `catalog → checkout`.

## Decisão

As URLs são um contrato do app, em [`shared/routes/paths.ts`](../../src/shared/routes/paths.ts), que é da Plataforma:

- `routePatterns` guarda os padrões usados pelas rotas (`/`, `/produto/:id`, `/carrinho`, `/login`, `/conta`);
- `paths` guarda os geradores de link (`paths.product(id)`, `paths.cart()`…).

Cada módulo continua dono das suas telas: o `routes.tsx` de cada um associa os padrões às suas páginas, e o shell só junta as listas.

## Consequências

- Um link entre módulos não cria dependência entre eles.
- `shared` passa a conhecer os *nomes* das telas de negócio, mas não o código delas. É a única exceção à regra de `shared` sem negócio.
- Uma rota nova exige uma linha num arquivo da Plataforma.
- Alternativas descartadas:
  - **strings literais nos links:** quebram em silêncio quando a URL muda;
  - **URLs exportadas por cada módulo:** exigiriam inversão de dependência para um simples link.
