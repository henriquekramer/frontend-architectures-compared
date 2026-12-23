# Visão geral da arquitetura

Este projeto é um **monolito modular por domínio**: um app, um build e um deploy, dividido em módulos de negócio com fronteiras explícitas. Este documento explica como as regras foram aplicadas aqui e aponta onde cada uma aparece no código.

Se você nunca trabalhou com monolito modular, leia antes o [guia para quem está chegando](../guia-monolito-modular.md), que explica o estilo sem depender deste projeto.

## Unidades

| Unidade | Tipo | Dono | Papel |
|---|---|---|---|
| [`src/app`](../../src/app) | shell | Plataforma | bootstrap, providers, junção das rotas, layout, header, 404 e ligação entre a infraestrutura e os módulos |
| [`src/modules/catalog`](../../src/modules/catalog) | módulo | Catálogo | listagem, busca, filtro e detalhe de produto |
| [`src/modules/checkout`](../../src/modules/checkout) | módulo | Checkout | carrinho: query, adicionar, alterar, remover, totais e mini-carrinho |
| [`src/modules/account`](../../src/modules/account) | módulo | Conta | login, sessão, `/me`, perfil, logout e o guard `RequireAuth` |
| [`src/shared`](../../src/shared) | infraestrutura | Plataforma | UI kit, HTTP, QueryClient, config, contrato de URLs, formatação e tema |

## Grafo de dependências

O diagrama abaixo é o mesmo grafo declarado em `moduleDependencies`, no [`eslint.config.js`](../../eslint.config.js). Se um mudar, o outro muda no mesmo PR.

```mermaid
flowchart TD
  app["app (shell)"] --> catalog
  app --> checkout
  app --> account
  app --> shared
  catalog -- "AddToCartButton" --> checkout
  catalog --> shared
  checkout --> shared
  account --> shared
```

- `app` pode importar qualquer módulo e `shared`. Nenhum módulo importa `app`.
- `catalog → checkout` é a **única aresta entre módulos de domínio**: o card e o detalhe do produto usam o `AddToCartButton`. O inverso é proibido.
- `account` não depende de módulos de domínio, e nenhum módulo de domínio depende de `account`. Quem usa a sessão é o shell.
- `shared` não importa nada do projeto.
- `mocks/` e `test/` ficam fora de `src/`. Só o bootstrap (por import dinâmico) e os arquivos de teste podem usá-los.

## Um módulo por dentro

Todos os módulos têm a mesma estrutura ([ADR 0004](../adr/0004-estrutura-interna-dos-modulos.md)). O `checkout`, por exemplo:

```
src/modules/checkout/
├── index.ts      # API pública: o contrato com o resto do app
├── routes.tsx    # rotas que o módulo entrega ao shell
├── pages/        # um componente por rota (CartPage)
├── components/   # o resto da UI do módulo (CartItemRow, AddToCartButton…)
├── api/          # o que fala com o backend: DTO, mapper, queries, mutations
└── model/        # domínio sem backend: tipos, regras puras (totals), stores, schemas
```

A regra para escolher entre as duas últimas: `api/` fala com o backend, e `model/` é domínio que não depende dele. O conceito de cada parte, com o que entra, o que não entra e os casos de fronteira, está em [anatomia de um módulo](anatomia-de-um-modulo.md).

## API pública

De fora, um módulo só se importa pelo `index.ts`:

```ts
import { AddToCartButton } from '@/modules/checkout'                            // ✅ pela API pública
import { AddToCartButton } from '@/modules/checkout/components/AddToCartButton' // ❌ desvio da API pública
```

Dentro do módulo, os imports são relativos e livres: a squad reorganiza o que quiser sem quebrar ninguém. Cada export de cada módulo está em [contratos dos módulos](contratos-dos-modulos.md).

## Cada contexto com o seu modelo

"Produto" existe em dois módulos, com dois modelos diferentes:

| Módulo | Tipo | Campos |
|---|---|---|
| `catalog` | [`Product`](../../src/modules/catalog/model/types.ts) | `id`, `name`, `description`, `priceInCents`, `imageUrl`, `categoryId` |
| `checkout` | [`CartProduct`](../../src/modules/checkout/model/types.ts) | `id`, `name`, `priceInCents`, `imageUrl` |

O backend manda o produto completo dentro de cada item do carrinho. O checkout mapeia só o que usa, com DTO e mapper próprios, e não importa nada do catálogo. A duplicação é pequena, visível e intencional: sem ela, o carrinho dependeria do catálogo e fecharia um ciclo com `catalog → checkout` ([ADR 0002](../adr/0002-cada-contexto-com-seu-modelo.md)).

## Como os módulos conversam

| Mecanismo | Quando usar | Neste projeto |
|---|---|---|
| Chamada pela API pública | um módulo precisa de algo que outro expõe, e a aresta não cria ciclo | `ProductCard` usa `AddToCartButton` de `@/modules/checkout` |
| Composição no shell | um bloco junta peças de vários módulos | [`app/layout/Header.tsx`](../../src/app/layout/Header.tsx) encaixa `SearchBox`, `CartBadge`, `UserMenu` e `ThemeToggle` |
| Inversão de dependência | quem está "embaixo" precisa de algo de quem está "em cima", ou a aresta direta criaria ciclo | [`app/setup/configure-api.ts`](../../src/app/setup/configure-api.ts) passa `getSessionToken` e `endSession` ao cliente HTTP |
| Eventos | reagir a algo sem acoplar | não usado: nenhum fluxo do escopo precisa |

## Contrato de URLs

As URLs são um contrato do app, e não de um módulo. Elas ficam em [`shared/routes/paths.ts`](../../src/shared/routes/paths.ts): `routePatterns` para as rotas e `paths` para os links. Por isso o [`CartItemRow`](../../src/modules/checkout/components/CartItemRow.tsx) linka a página do produto com `paths.product(id)` sem criar a aresta `checkout → catalog`. Cada módulo continua dono das suas telas: o `routes.tsx` de cada um associa os padrões às suas páginas, e o [`router.tsx`](../../src/app/routing/router.tsx) do shell só junta as listas ([ADR 0005](../adr/0005-urls-como-contrato-do-app.md)).

## Estado

| Estado | Mecanismo | Local (privado do dono) |
|---|---|---|
| Produtos e categorias | TanStack Query | `catalog/api/product.queries.ts` |
| Carrinho | TanStack Query (o servidor é a fonte da verdade) | `checkout/api/cart.queries.ts`; as mutations gravam no cache o carrinho retornado |
| Usuário logado (`/me`) | TanStack Query | `account/api/me.queries.ts` |
| Token e usuário da sessão | Zustand + persist | `account/model/session-store.ts` |
| Tema | Zustand + persist | `shared/theme/theme-store.ts` |
| Busca e filtro | URL (`?q=&category=`) | `catalog/model/search-params.ts` |

**Regra de posse:** query keys e stores são privadas do módulo dono. Nenhum módulo lê ou invalida o cache de outro. Quando outro módulo precisa mudar algo, o dono expõe um comando com nome de negócio. É o caso de [`endSession`](../../src/modules/account/model/session.ts): o shell encerra a sessão sem saber que isso envolve uma store e uma query.

## Como as regras são garantidas

O [`eslint-plugin-boundaries`](https://www.jsboundaries.dev) roda dentro do ESLint, então o erro aparece no editor e no CI. A config em [`eslint.config.js`](../../eslint.config.js) classifica cada arquivo num **elemento**: `app`, `module` (capturando o nome), `shared` (capturando a pasta), `mocks` ou `test-support`. As políticas, em linguagem simples:

1. o shell pode usar módulos, `shared` e (só no bootstrap) `mocks`;
2. módulos podem usar `shared`;
3. um módulo só usa outro se a aresta estiver em `moduleDependencies`;
4. pastas de `shared` podem usar umas às outras;
5. arquivos de teste podem usar `mocks` e `test`;
6. de fora, um módulo ou uma pasta de `shared` só se importa pelo `index.ts`.

Além disso:

- `boundaries/no-unknown-files` exige que todo arquivo de `src/`, `mocks/` e `test/` pertença a um elemento;
- `findModuleCycle` recusa um `moduleDependencies` com ciclo de qualquer tamanho, ao carregar a config;
- comentários `eslint-disable` não valem nesses arquivos (`linterOptions.noInlineConfig`), para que ninguém desligue a fronteira sem passar pela Plataforma.

As próprias regras têm teste: [`eslint.config.test.ts`](../../eslint.config.test.ts) roda o ESLint com esta config sobre arquivos de exemplo.

As mensagens de erro são em português:

- `Dependência não permitida: module "checkout" → module "catalog". Veja o grafo em eslint.config.js (ADR 0003)`
- `Importe "checkout" pela API pública (index.ts), não por model/totals.ts`

`pnpm lint` roda tudo. `pnpm lint:boundaries` roda só as fronteiras, e é um step próprio no CI ([ADR 0003](../adr/0003-dependencias-declaradas-entre-modulos.md)).
