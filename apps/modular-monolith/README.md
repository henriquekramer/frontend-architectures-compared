# Mini Loja · Monolito modular por domínio

> Parte do comparativo [Frontend Architectures Compared](../../README.md).

Aplicação React de referência em **monolito modular por domínio**, num cenário fictício: um e-commerce mantido por **4 squads no mesmo código**. É um app, um build e um deploy, dividido em módulos de negócio com fronteiras explícitas e checadas por ferramenta. A interface é simples de propósito: o foco é onde cada responsabilidade fica e como as fronteiras entre módulos e squads são garantidas.

Se você nunca trabalhou com monolito modular, comece pelo [guia para quem está chegando](docs/guia-monolito-modular.md).

## Como rodar

Pré-requisitos: Node 24 (há um `.nvmrc`) e Corepack, que já vem com o Node.

```bash
nvm use
corepack enable
cd apps/modular-monolith
pnpm install
pnpm dev
```

Abra http://localhost:5173. Não há backend: o [MSW](https://mswjs.io) intercepta as chamadas `/api/*` no navegador e responde com os dados de `mocks/`.

Credenciais de demonstração: `demo@mini-loja.test` / `demo1234`.

> O carrinho fica na memória da página: recarregar reinicia o carrinho. A sessão (token) persiste no `localStorage`.

## Scripts

| Script | O que faz |
|---|---|
| `pnpm dev` | Servidor de desenvolvimento com MSW |
| `pnpm build` | Build de produção (sem mocks) |
| `pnpm build:e2e` | Build com mocks (`--mode e2e`), usado pela suíte E2E |
| `pnpm preview` | Serve o último build em http://localhost:4173 |
| `pnpm typecheck` | TypeScript em modo strict |
| `pnpm lint` | ESLint, incluindo as fronteiras entre módulos |
| `pnpm lint:boundaries` | Só as regras de fronteira ([eslint-plugin-boundaries](https://www.jsboundaries.dev)) |
| `pnpm test` / `pnpm test:watch` | Vitest + Testing Library + MSW |
| `pnpm e2e` / `pnpm e2e:ui` | Playwright (Chromium) contra o build com mocks |
| `pnpm check` | typecheck, lint, testes e build, na ordem do CI |

Antes do primeiro `pnpm e2e`, instale o navegador: `pnpm exec playwright install chromium`. Para rodar a suíte contra um ambiente que já está no ar: `E2E_BASE_URL=https://meu-ambiente pnpm e2e`. Os textos da interface são contrato da suíte: mudar um rótulo quebra o E2E, e isso é intencional.

## Tour de 5 minutos

1. **O grafo.** Abra [`eslint.config.js`](eslint.config.js) e procure `moduleDependencies`. É a lista das únicas dependências permitidas entre módulos: `catalog → checkout`, e mais nada. Ver a [visão geral](docs/arquitetura/visao-geral.md).
2. **Um módulo por dentro.** Abra [`src/modules/checkout/`](src/modules/checkout/). O [`index.ts`](src/modules/checkout/index.ts) é o contrato (3 exports). `routes.tsx` entrega as rotas ao shell, e `pages/`, `components/`, `api/` e `model/` são privados.
3. **Siga um clique em "Adicionar ao carrinho":**
   - [`catalog/components/ProductCard.tsx`](src/modules/catalog/components/ProductCard.tsx) importa `AddToCartButton` de `@/modules/checkout`, pela API pública;
   - a mutation em [`checkout/api/cart.mutations.ts`](src/modules/checkout/api/cart.mutations.ts) grava o carrinho no cache, que é privado do checkout;
   - [`shared/api/http-client.ts`](src/shared/api/http-client.ts) faz o HTTP;
   - [`mocks/`](mocks/) é o backend falso.
4. **Inversão de dependência.** `shared/api` precisa do token, mas não pode importar módulos. Veja como [`app/setup/configure-api.ts`](src/app/setup/configure-api.ts) liga o cliente HTTP a `getSessionToken` e `endSession` do `account` ([ADR 0006](docs/adr/0006-inversao-de-dependencia-no-http.md)).
5. **O lint trabalhando.** Rode `pnpm lint:boundaries` na `main`: nenhum erro. Depois rode `pnpm demo:violacao && pnpm lint:boundaries` e veja 3 erros. `pnpm demo:reverter` desfaz. Ver os [exercícios](docs/exercicios.md#demo-de-violação).

## Squads

| Squad | Onde |
|---|---|
| Catálogo | `src/modules/catalog` |
| Checkout | `src/modules/checkout` |
| Conta | `src/modules/account` |
| Plataforma | `src/app` (shell, header, 404), `src/shared`, `mocks`, `e2e`, configs, CI e docs |

Os times em [`.github/CODEOWNERS`](.github/CODEOWNERS) são fictícios (`@mini-loja-modular/...`): o arquivo é ilustrativo e mostra como a divisão ficaria num repositório próprio. O GitHub só lê o CODEOWNERS da raiz do repositório. Detalhes em [squads e ownership](docs/arquitetura/squads-e-ownership.md).

## Documentação

- [Guia de monolito modular para quem está chegando](docs/guia-monolito-modular.md)
- [Visão geral da arquitetura](docs/arquitetura/visao-geral.md)
- [Anatomia de um módulo](docs/arquitetura/anatomia-de-um-modulo.md): o que vai em `pages/`, `components/`, `api/` e `model/`
- [Contratos dos módulos](docs/arquitetura/contratos-dos-modulos.md)
- [Onde vai cada coisa](docs/arquitetura/onde-vai-cada-coisa.md)
- [Squads e ownership](docs/arquitetura/squads-e-ownership.md)
- [Pontos fortes e fracos para 4 squads](docs/arquitetura/pontos-fortes-e-fracos.md)
- [Decisões de arquitetura (ADRs)](docs/adr/)
- [Exercícios: onde isso vai?](docs/exercicios.md)
