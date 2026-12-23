# ADR 0004: inversão de dependência entre `shared/api` e a sessão

- **Status:** aceito
- **Data:** 2026-09-28

## Contexto

O cliente HTTP (`shared/api`) precisa enviar o token e reagir a um 401. O token vive em `entities/user`, e `shared` não pode importar camadas acima.

## Decisão

`shared/api` expõe `configureHttpClient({ getToken, onUnauthorized })`. No bootstrap, `app/setup/configure-api.ts` fornece as duas funções usando a sessão de `entities/user`, o `QueryClient` e o router. Quando o 401 é um resultado esperado da tela (senha errada no login), a chamada usa `handleUnauthorized: false`.

## Consequências

- `shared` continua sem regra de negócio e testável isoladamente.
- O comportamento global de "sessão expirada" fica num único lugar.
- O mesmo padrão vale para qualquer infraestrutura que precise de algo do domínio: `shared` define a interface e `app` liga a implementação.
