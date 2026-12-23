# ADR 0006: sessão como port, e tema e cupom aplicado como estado de tela

- **Status:** aceito
- **Data:** 2026-09-30

## Contexto

A sessão (token e usuário) é usada pelo cliente HTTP, que é infraestrutura, e pela tela, que precisa reagir quando ela muda. O tema e o cupom aplicado são estado do cliente, mas sem regra de negócio.

## Decisão

- **Sessão:** port [`SessionStorage`](../../src/application/account/ports.ts) com `get`, `save`, `clear` e `subscribe`. O adapter [`ZustandSessionStorage`](../../src/infrastructure/account/zustand-session-storage.ts) usa `zustand/vanilla` com `persist` no `localStorage`. A tela nunca vê o Zustand: [`useSession`](../../src/presentation/account/use-session.ts) usa o `useSyncExternalStore` do React sobre `account.subscribeSession` e `account.getSession`.
- **401:** o cliente HTTP recebe `getToken` e `onUnauthorized` do `compose`, que os liga à sessão. Ninguém navega a partir da infraestrutura: o guard [`RequireAuth`](../../src/presentation/account/RequireAuth.tsx) reage à sessão e redireciona para `/login`. O [`useSessionCacheSync`](../../src/presentation/account/use-session-cache-sync.ts), montado na `App`, tira os dados da conta do cache quando a sessão acaba.
- **Logout:** [`useLogout`](../../src/presentation/account/use-logout.ts) navega primeiro, com `flushSync`, e só depois encerra a sessão. Encerrar antes faria o guard mandar para `/login`. O `flushSync` só funciona com o `RouterProvider` de `react-router/dom`; com o de `react-router`, a suíte E2E pegou o bug em navegador real.
- **Tema e cupom aplicado:** estado de tela na presentation, com Zustand ([`theme-store.ts`](../../src/presentation/ui/theme/theme-store.ts) com persist, [`applied-coupon-store.ts`](../../src/presentation/cart/applied-coupon-store.ts) sem persist). Sem port e sem caso de uso: é exceção deliberada.

## Consequências

- O `configure-api.ts` das outras versões deixa de existir como conceito à parte: a ligação entre HTTP e sessão é só mais uma linha da composition root.
- No Clean, o Zustand da sessão virou detalhe quase dispensável: um adapter com `localStorage` e uma lista de listeners faria o mesmo. Ele ficou pela paridade de stack entre as versões.
- Nem tudo passa pelo centro. Criar port e caso de uso para o tema seria o tipo de cerimônia que faz o time rejeitar o Clean.
