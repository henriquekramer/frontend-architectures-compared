# Mini Loja · Clean Architecture

> Parte do comparativo [Frontend Architectures Compared](../../README.md).

Aplicação React de referência em **Clean Architecture / hexagonal**, num cenário fictício: um e-commerce mantido por **4 squads no mesmo código**. É a terceira versão da mesma Mini Loja: as outras duas estão em [Feature-Sliced Design](../fsd/README.md) e em [monolito modular por domínio](../modular-monolith/README.md). A interface é simples de propósito: o foco é onde cada responsabilidade fica e como a regra de dependência é garantida.

> **Antes de comparar.** A Mini Loja tem pouca regra de negócio no front: o backend decide quase tudo. É o cenário em que o Clean mais parece cerimônia. Por isso esta versão tem **uma funcionalidade a mais, promoções e cupom no carrinho**, que não existe nas outras duas. O escopo comum é o mesmo, e a prova disso é a suíte E2E copiada do monolito, que roda aqui sem alteração ([`e2e/README.md`](e2e/README.md)). Se o produto real tiver regras pesadas no front (cálculos, elegibilidade, validações complexas, offline), o Clean pesa mais na decisão do que esta comparação sugere. Ver o [ADR 0005](docs/adr/0005-regras-de-preco-no-front.md).

## Como rodar

Pré-requisitos: Node 24 (há um `.nvmrc`) e Corepack, que já vem com o Node.

```bash
nvm use
corepack enable
cd apps/clean
pnpm install
pnpm dev
```

Abra http://localhost:5173. Não há backend: o [MSW](https://mswjs.io) intercepta as chamadas `/api/*` no navegador e responde com os dados de `mocks/`.

Credenciais de demonstração: `demo@mini-loja.test` / `demo1234`.

Cupons de demonstração:

| Cupom | O que faz |
|---|---|
| `BEMVINDO10` | 10% de desconto em compras a partir de R$ 100 |
| `MENOS30` | R$ 30 de desconto em compras a partir de R$ 150 |
| `CASA15` | 15% de desconto só nos itens da categoria Casa |
| `NATAL2025` | vencido: mostra "Cupom expirado" |

Além dos cupons, livros têm "leve 3, pague 2" automático, e o frete (R$ 19,90) é grátis a partir de R$ 200 depois dos descontos.

> O carrinho e o cupom aplicado vivem em memória: recarregar a página zera os dois. A sessão (token) e o tema persistem no `localStorage`.

## Scripts

| Script | O que faz |
|---|---|
| `pnpm dev` | Servidor de desenvolvimento com MSW |
| `pnpm build` | Build de produção (sem mocks) |
| `pnpm build:e2e` | Build com mocks, usado pela suíte E2E |
| `pnpm preview` | Serve o build |
| `pnpm typecheck` | TypeScript em modo strict |
| `pnpm lint` | ESLint, incluindo a regra de dependência |
| `pnpm lint:boundaries` | Só as regras de arquitetura (camadas e pureza do centro) |
| `pnpm test` / `pnpm test:watch` | Vitest + Testing Library + MSW |
| `pnpm e2e` / `pnpm e2e:ui` | Playwright contra o build com mocks |
| `pnpm check` | typecheck, lint, testes e build, na ordem do CI |

## Tour de 5 minutos

1. **As camadas.** Em `src/` estão `domain`, `application`, `infrastructure`, `presentation` e `main`. As dependências só apontam para o centro: o domínio não conhece ninguém, a aplicação só conhece o domínio, a infraestrutura e a apresentação conhecem os dois, e só o `main` conhece tudo. Ver a [visão geral](docs/arquitetura/visao-geral.md).
2. **Siga um clique em "Adicionar ao carrinho":** [`AddToCartButton`](src/presentation/cart/AddToCartButton.tsx) → `useAddToCart` ([`queries.ts`](src/presentation/cart/queries.ts)) → `useUseCases().cart.addToCart` → [`add-to-cart.ts`](src/application/cart/add-to-cart.ts) → port [`CartRepository`](src/application/cart/ports.ts) → [`HttpCartRepository`](src/infrastructure/cart/http-cart-repository.ts) → `mocks/`. A tela nunca vê o adapter: quem liga os dois é a composition root.
3. **Siga o cálculo do preço:** [`CartSummary`](src/presentation/cart/CartSummary.tsx) → `useCartPricing` → `pricing.priceCart` → [`domain/pricing/price-cart.ts`](src/domain/pricing/price-cart.ts). Abra o teste [`price-cart.test.ts`](src/domain/pricing/price-cart.test.ts): a regra mais rica do app é testada sem React, sem MSW e sem mock.
4. **A composition root.** [`src/main/compose.ts`](src/main/compose.ts) cria a infraestrutura comum e entrega cada grupo ao `compose-*.ts` da squad dona. Os testes trocam o relógio e a sessão por fakes ([`compose.test.ts`](src/main/compose.test.ts)), ou montam os mesmos casos de uso sobre adapters em memória ([`create-in-memory-use-cases.ts`](test/fakes/create-in-memory-use-cases.ts)).
5. **O lint trabalhando.** Rode `pnpm lint:boundaries` na `main` (limpo). Depois rode `pnpm demo:violacao && pnpm lint` e veja 4 erros: a tela importando a infraestrutura, o domínio importando um pacote, a aplicação importando a apresentação e o domínio lendo o relógio. `pnpm demo:reverter` desfaz. Ver os [exercícios](docs/exercicios.md#demo-de-violação).

## Squads

| Squad | `domain/` | `application/` | `infrastructure/` | `presentation/` | `main/` |
|---|---|---|---|---|---|
| Catálogo | `catalog` | `catalog` | `catalog` | `catalog` | `compose-catalog.ts` |
| Checkout | `cart`, `pricing` | `cart`, `pricing` | `cart`, `pricing` | `cart` | `compose-checkout.ts` |
| Conta | `account` | `account` | `account` | `account` | `compose-account.ts` |
| Plataforma | `shared` | `shared`, `use-cases.ts` | `http`, `clock`, `config` | `app`, `ui` | `main.tsx`, `compose.ts` |

Com as camadas no topo, o código de cada squad fica espalhado por até 5 pastas. Os times em [`.github/CODEOWNERS`](.github/CODEOWNERS) são fictícios (`@clean-mini-loja/...`): o arquivo é ilustrativo e mostra como a divisão ficaria num repositório próprio. O GitHub só lê o CODEOWNERS da raiz do repositório. Detalhes em [squads e ownership](docs/arquitetura/squads-e-ownership.md).

## Documentação

- [Guia de Clean Architecture no frontend](docs/guia-clean.md): comece por aqui se você nunca usou Clean ou hexagonal
- [Visão geral da arquitetura](docs/arquitetura/visao-geral.md)
- [Onde vai cada coisa](docs/arquitetura/onde-vai-cada-coisa.md)
- [Casos de uso e ports](docs/arquitetura/casos-de-uso-e-ports.md)
- [Squads e ownership](docs/arquitetura/squads-e-ownership.md)
- [Pontos fortes e fracos para 4 squads](docs/arquitetura/pontos-fortes-e-fracos.md)
- [Decisões de arquitetura (ADRs)](docs/adr/)
- [Exercícios: onde isso vai?](docs/exercicios.md)
