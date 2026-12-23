# Visão geral da arquitetura

Este projeto aplica **Clean Architecture / hexagonal** ao frontend, na forma "pura": as camadas ficam no topo de `src/`, e cada domínio aparece como subpasta dentro delas ([ADR 0001](../adr/0001-adotar-clean-com-camadas-no-topo.md)). Este documento explica as regras e aponta onde cada uma aparece no código.

Se você nunca usou Clean ou hexagonal, leia antes o [guia para quem está chegando](../guia-clean.md).

## Camadas

| Camada | O que tem | Neste projeto |
|---|---|---|
| [`domain`](../../src/domain) | tipos e regras puras | produto, carrinho, sessão; parcelamento, totais, promoções, cupons e frete |
| [`application`](../../src/application) | casos de uso, portas de entrada e de saída, erros | listar produtos, adicionar ao carrinho, buscar cupom, calcular o preço, entrar |
| [`infrastructure`](../../src/infrastructure) | adapters das portas de saída | cliente HTTP, repositórios HTTP, sessão com Zustand, relógio, variáveis de ambiente |
| [`presentation`](../../src/presentation) | React: telas, componentes, hooks de cache, estado de tela | catálogo, carrinho, conta, shell (`app`) e UI kit (`ui`) |
| [`main`](../../src/main) | composition root | `main.tsx` e `compose*.ts` |

Fora de `src/` ficam o backend falso ([`mocks/`](../../mocks)), os fakes e fixtures de teste ([`test/`](../../test)) e a suíte E2E ([`e2e/`](../../e2e)).

## Regra de dependência

```mermaid
flowchart LR
  main --> presentation
  main --> infrastructure
  main --> application
  main --> domain
  presentation --> application
  infrastructure --> application
  application --> domain
  presentation -.-> domain
  infrastructure -.-> domain
```

| Camada | Pode importar | Pacotes externos | Papel |
|---|---|---|---|
| `domain` | `domain` | nenhum | tipos e regras puras |
| `application` | `application`, `domain` | nenhum | casos de uso e ports |
| `infrastructure` | `infrastructure`, `application`, `domain` | sim (Zustand, etc.) | adapters: HTTP, storage, relógio, env |
| `presentation` | `presentation`, `application`, `domain` | sim (React, Router, Query, Zustand, Zod) | telas, componentes, hooks; **nunca importa `infrastructure`** |
| `main` | tudo, e `mocks` | sim | composition root |

O lint deixa a camada `main` importar `mocks`. A convenção é que só o [`main.tsx`](../../src/main/main.tsx) faça isso, por import dinâmico, para o MSW ficar fora do bundle principal: um import estático em outro arquivo de `main` passaria no lint.

Além dos imports, `domain` e `application` não usam globais de ambiente: `fetch`, `localStorage`, `sessionStorage`, `window`, `document`, `navigator`, `new Date()` e `Date.now()`. A data vem do port [`Clock`](../../src/application/shared/clock.ts).

**Imports entre domínios da mesma camada são livres.** `domain/cart` usa o `Product` de `domain/catalog`; `presentation/catalog` usa o `useCart()` de `presentation/cart`. O Clean não diz nada sobre domínios na mesma camada, e esta versão seguiu o Clean "de livro" ([ADR 0004](../adr/0004-imports-livres-entre-dominios.md)). Não há `index.ts` obrigatório por domínio: importa-se o arquivo.

**A presentation pode chamar funções puras do domínio direto**, como `getInstallmentPlan` no [`ProductPrice`](../../src/presentation/catalog/ProductPrice.tsx) e `promotionFor` no [`PromotionBadge`](../../src/presentation/catalog/PromotionBadge.tsx). O que envolve port passa por caso de uso.

## Vocabulário

| Termo | Nesta versão |
|---|---|
| Porta de entrada (driving port) | os tipos `*UseCases` em `application/*/use-cases.ts`, reunidos em [`application/use-cases.ts`](../../src/application/use-cases.ts) |
| Porta de saída (driven port) | as interfaces em `application/*/ports.ts` e `application/shared/clock.ts` |
| Adapter de entrada (driving) | a `presentation` (React) |
| Adapter de saída (driven) | as classes da `infrastructure` |
| Composition root | [`src/main/`](../../src/main) |

O catálogo completo está em [casos de uso e ports](casos-de-uso-e-ports.md).

## Estilo de código

- **Caso de uso:** função-fábrica `(deps) => (input) => output`, sem classe. Exemplo: [`find-coupon.ts`](../../src/application/pricing/find-coupon.ts).
- **Adapter:** classe que declara `implements` o port, para o compilador conferir o contrato e a relação ficar visível na assinatura. Exemplo: [`http-coupon-repository.ts`](../../src/infrastructure/pricing/http-coupon-repository.ts).
- **Domínio:** tipos e funções puras. Não lança erros: devolve resultados, como o `CouponOutcome` de [`coupon.ts`](../../src/domain/pricing/coupon.ts).
- Valores monetários são inteiros em centavos (`Cents`). Datas são números em milissegundos (epoch); o texto ISO da API é convertido no mapper ([`coupon.mapper.ts`](../../src/infrastructure/pricing/coupon.mapper.ts)).

## Onde cada ferramenta ficou

| Ferramenta | Onde | Por quê |
|---|---|---|
| React | só `presentation` e `main` | é o adapter de entrada |
| React Router | só `presentation` ([`router.tsx`](../../src/presentation/app/router.tsx)) | URL e navegação são assunto de tela |
| TanStack Query | só `presentation` (`queries.ts` de cada domínio) | é o cache de quem chama os casos de uso ([ADR 0002](../adr/0002-casos-de-uso-como-funcoes-e-query-na-presentation.md)) |
| Zustand | `infrastructure` (adapter da sessão) e `presentation` (tema e cupom aplicado) | detalhe de implementação num lugar, estado de tela no outro ([ADR 0006](../adr/0006-sessao-como-port-e-tema-pragmatico.md)) |
| Zod | só `presentation` ([`login-schema.ts`](../../src/presentation/account/login-schema.ts)) | validação de formulário |
| `fetch` | só [`http-client.ts`](../../src/infrastructure/http/http-client.ts) | HTTP é infraestrutura |
| `localStorage` | adapter da sessão e store do tema | armazenamento é infraestrutura; o tema é a exceção pragmática |
| `import.meta.env` | em `src/`, só [`env.ts`](../../src/infrastructure/config/env.ts), consumido pelo `main` (fora de `src/`, o backend falso também lê o prefixo da API) | ambiente é infraestrutura |

## Estado

| Estado | Mecanismo | Onde |
|---|---|---|
| Produtos e categorias | TanStack Query sobre `catalog.*` | [`presentation/catalog/queries.ts`](../../src/presentation/catalog/queries.ts) |
| Carrinho | TanStack Query sobre `cart.*` (o servidor é a fonte da verdade); as mutations gravam no cache o carrinho retornado, rodam em fila e cancelam um GET do carrinho em andamento | [`presentation/cart/queries.ts`](../../src/presentation/cart/queries.ts) |
| Preço do carrinho | calculado por `pricing.priceCart` quando o carrinho ou o cupom mudam (`useMemo`), sem cache do servidor | `useCartPricing` |
| Usuário logado (`/me`) | TanStack Query sobre `account.getCurrentUser` | [`presentation/account/queries.ts`](../../src/presentation/account/queries.ts) |
| Sessão (token e usuário) | port `SessionStorage` + adapter Zustand com persist; a tela lê com `useSyncExternalStore` | [`zustand-session-storage.ts`](../../src/infrastructure/account/zustand-session-storage.ts), [`use-session.ts`](../../src/presentation/account/use-session.ts) |
| Cupom aplicado | Zustand, em memória | [`applied-coupon-store.ts`](../../src/presentation/cart/applied-coupon-store.ts) |
| Tema | Zustand com persist | [`theme-store.ts`](../../src/presentation/ui/theme/theme-store.ts) |
| Busca e filtro | URL (`?q=&category=`), convertida em `ProductFilter` | [`filter-params.ts`](../../src/presentation/catalog/filter-params.ts) |

## Erros

O caminho de um erro atravessa as camadas, e cada uma faz uma coisa:

1. **Domínio:** não lança. Devolve resultados com significado (`{ status: 'expired' }`).
2. **Aplicação:** define as classes de erro ([`errors.ts`](../../src/application/shared/errors.ts) e os `errors.ts` de cada grupo) e as lança nos casos de uso (`CouponNotFoundError`, `InvalidQuantityError`).
3. **Infraestrutura:** traduz o HTTP. Rede e 5xx viram `ServiceUnavailableError`; 401 autenticado vira `UnauthorizedError` e encerra a sessão; 404 vira `null` onde tem significado; 401 no login vira `InvalidCredentialsError`. O resto chega como `RequestFailedError`.
4. **Apresentação:** escolhe o texto ([`presentation/cart/error-messages.ts`](../../src/presentation/cart/error-messages.ts), [`presentation/account/error-messages.ts`](../../src/presentation/account/error-messages.ts) e o genérico em [`presentation/app/error-messages.ts`](../../src/presentation/app/error-messages.ts)). A política de retry do [`query-client.ts`](../../src/presentation/app/query-client.ts) decide pela classe do erro, e não pelo status HTTP.

## Como as regras são garantidas

O [`eslint.config.js`](../../eslint.config.js) tem duas partes de arquitetura, também usadas sozinhas por `pnpm lint:boundaries`:

- **`boundariesConfig`** ([eslint-plugin-boundaries](https://www.jsboundaries.dev)): cada camada é um elemento, com as políticas da tabela acima. A opção `checkAllOrigins: true` é obrigatória: sem ela, o plugin ignora pacotes externos, e o domínio poderia importar React sem erro.
- **`pureCoreConfig`**: `no-restricted-globals` e `no-restricted-syntax` nos arquivos de `domain` e `application`, para barrar as globais de ambiente e o relógio escondido.
- Comentários `eslint-disable` não valem nesses arquivos (`linterOptions.noInlineConfig`).
- As próprias regras têm teste: [`eslint.config.test.ts`](../../eslint.config.test.ts) roda o ESLint com esta config sobre exemplos permitidos e proibidos.

Exemplos de mensagem:

- `A presentation não pode importar a infrastructure: peça o caso de uso por useUseCases(). Quem liga os adapters é src/main (ADR 0003).`
- `O centro (domain e application) não importa pacotes: "@tanstack/react-query" é detalhe de borda. Crie um port na application e um adapter na infrastructure (ADR 0001).`
- `O centro não lê o relógio: receba o "agora" pelo port Clock (application/shared/clock.ts). Ver ADR 0001.`
- `A camada application não pode importar presentation. Veja a regra de dependência em docs/arquitetura/visao-geral.md (ADR 0001).`

O TypeScript não enxerga nada disso: depois de `pnpm demo:violacao`, `pnpm typecheck` passa e `pnpm lint` falha ([exercícios](../exercicios.md#demo-de-violação)).
