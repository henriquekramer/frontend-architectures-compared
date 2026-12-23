# ADR 0007: MSW para os mocks

- **Status:** aceito
- **Data:** 2026-09-28

## Contexto

O projeto não tem backend, mas precisa de requisições reais para mostrar estados de carregamento, erro e cache.

## Decisão

- O [MSW](https://mswjs.io) 2 intercepta `/api/*` em dois ambientes:
  - no navegador ([`mocks/browser.ts`](../../mocks/browser.ts)), no dev e no build do E2E;
  - no Node ([`mocks/node.ts`](../../mocks/node.ts)), nos testes.
- Os dados ficam em memória ([`mocks/db.ts`](../../mocks/db.ts)), com `reset()`.
- O worker só sobe quando `VITE_ENABLE_MOCKS=true`, por import dinâmico em `main.tsx`, para ficar fora do bundle de produção.
- `mocks/` fica fora de `src/`, e o lint só deixa o bootstrap e os testes importarem de lá.

## Consequências

- O código da app é o mesmo que falaria com um backend real.
- O carrinho zera ao recarregar a página, porque vive na memória dela.
- Navegadores que não registram o service worker (como o navegador embutido de algumas ferramentas de desenvolvimento) mostram a página em branco. A verificação funcional é feita pela suíte E2E e no Chrome.
