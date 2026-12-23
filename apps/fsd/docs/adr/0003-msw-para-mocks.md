# ADR 0003: MSW para mockar a API

- **Status:** aceito
- **Data:** 2026-09-28

## Contexto

A demo não tem backend, mas precisa mostrar a camada HTTP real (cliente, header de auth, erros) funcionando.

## Decisão

Usar o Mock Service Worker. No navegador ele intercepta o `fetch` (via service worker) e, nos testes, via `setupServer`, com os mesmos handlers e o mesmo banco em memória (`mocks/db.ts`). Os mocks ficam fora de `src/`: simulam o backend e não fazem parte da arquitetura do frontend.

## Consequências

- O app não sabe que está mockado. Trocar pelo backend real é desligar `VITE_ENABLE_MOCKS`.
- Os testes exercitam o caminho completo: componente → query/mutation → `shared/api` → HTTP.
- O `public/mockServiceWorker.js` é gerado uma vez e versionado. O postinstall do MSW está desligado no `pnpm-workspace.yaml`.
