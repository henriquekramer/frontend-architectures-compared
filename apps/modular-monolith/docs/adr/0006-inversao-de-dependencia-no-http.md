# ADR 0006: inversão de dependência entre o HTTP e a sessão

- **Status:** aceito
- **Data:** 2026-09-28

## Contexto

O cliente HTTP ([`shared/api/http-client.ts`](../../src/shared/api/http-client.ts)) precisa enviar o token e reagir a um 401. Mas o token é do módulo `account`, e `shared` não pode importar módulos.

## Decisão

- `shared/api` expõe `configureHttpClient({ getToken, onUnauthorized })` e não conhece nenhum módulo.
- No bootstrap, [`app/setup/configure-api.ts`](../../src/app/setup/configure-api.ts) passa as duas funções:
  - `getSessionToken`;
  - um `onUnauthorized` que chama `endSession(queryClient)` e navega para `/login`.

  As duas vêm da API pública do `account`.
- Quando o 401 é um resultado esperado da tela (senha errada no login), a chamada usa `handleUnauthorized: false`.

## Consequências

- `shared` fica sem negócio e testável sozinho.
- O comportamento de "sessão expirada" fica num lugar só.
- O `account` não expõe a store de sessão, só comandos.
- O mesmo padrão vale para qualquer infraestrutura que precise de algo de um módulo: `shared` define a interface, e o shell liga a implementação.
