# ADR 0008: testes E2E com Playwright

- **Status:** aceito
- **Data:** 2026-09-28

## Contexto

Os testes de unidade e de integração verificam as peças, mas faltava um critério objetivo de que os fluxos funcionam de ponta a ponta no build real. O primeiro run da suíte provou o ponto: ele encontrou um bug no logout que os testes de integração não reproduziam (a navegação do React Router acontece numa transição do React, e o guard ainda estava montado quando a sessão era encerrada).

## Decisão

- Uma suíte [Playwright](https://playwright.dev) em [`e2e/`](../../e2e), só no Chromium, contra o build com mocks (`vite build --mode e2e` + `vite preview`).
- Os seletores usam só o que a pessoa vê: papéis, rótulos, textos e URLs. Nunca classes, `data-testid` ou estrutura de pastas.
- `E2E_BASE_URL` aponta a suíte para qualquer ambiente já no ar.
- A suíte roda num job próprio do CI.

## Consequências

- Mudar um texto visível quebra a suíte. É intencional: os textos são contrato de comportamento.
- A suíte é independente da estrutura de pastas e continua válida em qualquer refatoração interna.
- O `webServer` do Playwright chama o `vite` direto, e não pelos scripts do `pnpm`. Com o `pnpm` como intermediário, o `vite preview` ficava órfão e o encerramento da suíte travava.
