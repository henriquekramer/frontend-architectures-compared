# Frontend Architectures Compared

A mesma aplicação React construída três vezes, uma em cada arquitetura: **Feature-Sliced Design**, **monolito modular por domínio** e **Clean Architecture / hexagonal**. Mesmas telas, mesma API falsa e mesma suíte E2E. O que muda é onde cada código mora e quem pode importar quem.

> **In English:** the same small React store built three times, with Feature-Sliced Design, a domain-based modular monolith and Clean Architecture. Same screens, same mocked API, same E2E suite, so the only variable is the architecture. Boundaries are enforced by lint and CI, and each app ships a one-command demo that breaks them on purpose. Docs are in Portuguese.

| Catálogo | Carrinho (versão Clean, com promoções) |
|---|---|
| ![Catálogo de produtos da Mini Loja](docs/images/catalogo.png) | ![Carrinho com promoção e cálculo de frete](docs/images/carrinho.png) |

## Por que este projeto

Comparações de arquitetura costumam parar no diagrama. Aqui dá para abrir o mesmo botão "Adicionar ao carrinho" nas três versões e ver o custo e o ganho de cada escolha.

O cenário é fictício: um e-commerce mantido por quatro squads (Catálogo, Checkout, Conta e Plataforma) no mesmo repositório de frontend. A interface é simples de propósito.

## As três versões

| | [FSD](apps/fsd) | [Monolito modular](apps/modular-monolith) | [Clean](apps/clean) |
|---|---|---|---|
| Primeiro corte das pastas | camadas de UI | domínio de negócio | camadas de dependência |
| Onde fica o carrinho | 4 camadas | 1 módulo | 5 camadas |
| Quem checa as fronteiras | steiger | eslint-plugin-boundaries | eslint-plugin-boundaries e regras de pureza |
| Fronteira entre domínios no lint | sim | sim, com grafo declarado e sem ciclos | não, só entre camadas |
| Cerimônia numa tela simples | média | baixa | alta |
| Melhor quando | o time quer um vocabulário comum de UI | os times são divididos por domínio | há regra de negócio de verdade no front |

### Regra de dependência de cada uma

As setas mostram quem pode importar quem.

**Feature-Sliced Design:** cada camada só importa das que estão abaixo.

```mermaid
flowchart LR
  app --> pages --> widgets --> features --> entities --> shared
```

**Monolito modular:** cada módulo é privado, menos o `index.ts`. Só existe uma aresta entre domínios.

```mermaid
flowchart LR
  shell["app (shell)"] --> catalog & checkout & account
  catalog -->|AddToCartButton| checkout
  catalog & checkout & account --> shared
```

**Clean Architecture:** tudo aponta para o domínio, e só o `main` conhece todas as camadas.

```mermaid
flowchart LR
  main --> presentation & infrastructure
  presentation & infrastructure --> application --> domain
```

A análise completa, com números e recomendação, está no **[comparativo](docs/comparativo.md)**.

## Como rodar

Pré-requisitos: Node 24 e Corepack. Cada app é independente, com o próprio `package.json`.

```bash
nvm use
corepack enable
cd apps/fsd        # ou apps/modular-monolith, ou apps/clean
pnpm install
pnpm dev
```

Abra http://localhost:5173. Não há backend: o [MSW](https://mswjs.io) responde às chamadas `/api/*` no navegador. Para entrar, use `demo@mini-loja.test` / `demo1234`.

## Veja a arquitetura barrar um erro

Cada app traz um patch com violações propositais. O TypeScript aceita todas. O lint, não.

```bash
cd apps/modular-monolith
pnpm demo:violacao     # aplica o patch
pnpm typecheck         # passa
pnpm lint:boundaries   # falha com 3 erros
pnpm demo:reverter     # desfaz
```

No FSD, o comando de lint é `pnpm lint:fsd`. No Clean, é `pnpm lint`.

## Por onde começar

| Se você quer | Abra |
|---|---|
| Decidir entre as três | [Comparativo](docs/comparativo.md) |
| Entender uma arquitetura do zero | Guias de [FSD](apps/fsd/docs/guia-fsd.md), [monolito modular](apps/modular-monolith/docs/guia-monolito-modular.md) e [Clean](apps/clean/docs/guia-clean.md) |
| Saber por que cada decisão foi tomada | ADRs de [FSD](apps/fsd/docs/adr), [monolito modular](apps/modular-monolith/docs/adr) e [Clean](apps/clean/docs/adr) |
| Praticar | Exercícios "onde isso vai?" de [FSD](apps/fsd/docs/exercicios.md), [monolito modular](apps/modular-monolith/docs/exercicios.md) e [Clean](apps/clean/docs/exercicios.md) |

## Stack

React 19, TypeScript, Vite, React Router, TanStack Query, Zustand, Zod, MSW, Vitest, Testing Library, Playwright e GitHub Actions.

## Licença

[MIT](LICENSE)
