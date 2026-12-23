# ADR 0007: MSW para os mocks

- **Status:** aceito
- **Data:** 2026-09-30

## Contexto

O projeto não tem backend, mas precisa de requisições reais para mostrar os adapters HTTP, os estados de carregamento, os erros e o cache. O backend falso tem que ser o mesmo das outras versões.

## Decisão

- `mocks/` e `public/mockServiceWorker.js` são copiados da versão em FSD, com os mesmos dados e endpoints. O único acréscimo é o endpoint de cupons (`GET /api/coupons/:code`, [`handlers/coupons.ts`](../../mocks/handlers/coupons.ts)).
- O [MSW](https://mswjs.io) 2 intercepta `/api/*` no navegador ([`mocks/browser.ts`](../../mocks/browser.ts)), no dev e no build do E2E, e no Node ([`mocks/node.ts`](../../mocks/node.ts)), nos testes.
- O worker só sobe quando `VITE_ENABLE_MOCKS=true`, por import dinâmico em [`main.tsx`](../../src/main/main.tsx). Só o `main` pode importar `mocks/` dentro de `src/`.

## Consequências

- O app não sabe que está mockado: trocar pelo backend real é desligar `VITE_ENABLE_MOCKS`.
- O carrinho zera ao recarregar a página, porque vive na memória dela.
- Os testes de casos de uso não precisam do MSW: usam fakes em memória nos ports. O MSW fica para os testes de adapters, de telas e da composition root.
- Navegadores que não registram o service worker (como o navegador embutido de algumas ferramentas) mostram a página em branco. A verificação funcional é feita pela suíte E2E e no Chrome.
