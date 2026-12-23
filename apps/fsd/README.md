# Mini Loja · Feature-Sliced Design

> Parte do comparativo [Frontend Architectures Compared](../../README.md).

Aplicação React de referência em [Feature-Sliced Design](https://feature-sliced.design) (FSD), num cenário fictício: um e-commerce mantido por **4 squads no mesmo código**. A interface é simples de propósito: o foco é onde cada responsabilidade fica e como as fronteiras entre camadas e squads são garantidas.

## Como rodar

Pré-requisitos: Node 24 (há um `.nvmrc`) e Corepack, que já vem com o Node.

```bash
nvm use
corepack enable
cd apps/fsd
pnpm install
pnpm dev
```

Abra http://localhost:5173. Não há backend: o [MSW](https://mswjs.io) intercepta as chamadas `/api/*` no navegador e responde com os dados de `mocks/`.

Credenciais de demonstração: `demo@mini-loja.test` / `demo1234`.

> Os dados ficam em memória: recarregar a página reinicia o carrinho. A sessão (token) persiste no `localStorage`.

## Scripts

| Script | O que faz |
|---|---|
| `pnpm dev` | Servidor de desenvolvimento com MSW |
| `pnpm build` | Build de produção (sem mocks) |
| `pnpm preview` | Serve o build. Para usar com mocks: `VITE_ENABLE_MOCKS=true pnpm build && pnpm preview` |
| `pnpm typecheck` | TypeScript em modo strict |
| `pnpm lint` | ESLint |
| `pnpm lint:fsd` | [Steiger](https://github.com/feature-sliced/steiger), o linter oficial das regras do FSD |
| `pnpm test` / `pnpm test:watch` | Vitest + Testing Library + MSW |
| `pnpm check` | Tudo acima, na ordem do CI |

## Tour de 5 minutos

1. **As camadas.** Em `src/` estão `app → pages → widgets → features → entities → shared`. Cada camada só importa das que estão abaixo. Ver a [visão geral](docs/arquitetura/visao-geral.md).
2. **Um slice por dentro.** Abra `src/features/checkout/add-to-cart/`: `ui/` (o botão), `model/` (a mutation), `api/` (a requisição) e `index.ts`, a única porta de entrada para quem está fora.
3. **Siga um clique em "Adicionar ao carrinho":** `pages/catalog/catalog-home` → `widgets/catalog/product-grid` (injeta o botão no slot do `ProductCard`) → `features/checkout/add-to-cart` → `entities/cart` (cache do carrinho) → `shared/api` (HTTP) → `mocks/` (backend falso).
4. **Inversão de dependência.** `shared/api/http-client.ts` precisa do token, mas não pode importar `entities/user`. Veja como `app/setup/configure-api.ts` liga as duas pontas ([ADR 0004](docs/adr/0004-inversao-de-dependencia-no-auth.md)).
5. **O lint trabalhando.** Rode `pnpm lint:fsd` na `main` (só avisos). Depois rode `pnpm demo:violacao && pnpm lint:fsd` e veja 3 erros. `pnpm demo:reverter` desfaz. Ver os [exercícios](docs/exercicios.md#demo-de-violação).

## Squads

| Squad | Onde |
|---|---|
| Catálogo | `pages/catalog`, `widgets/catalog`, `features/catalog`, `entities/product` |
| Checkout | `pages/checkout`, `widgets/checkout`, `features/checkout`, `entities/cart` |
| Conta | `pages/account`, `features/account`, `entities/user` |
| Plataforma | `app`, `shared`, `widgets/header`, `features/toggle-theme`, `pages/not-found`, `mocks`, CI e docs |

Os times em [`.github/CODEOWNERS`](.github/CODEOWNERS) são fictícios (`@fsd-mini-loja/...`): o arquivo é ilustrativo e mostra como a divisão ficaria num repositório próprio. O GitHub só lê o CODEOWNERS da raiz do repositório. Detalhes em [squads e ownership](docs/arquitetura/squads-e-ownership.md).

## Documentação

- [Guia de FSD para quem está chegando](docs/guia-fsd.md): comece por aqui se você nunca usou Feature-Sliced Design
- [Visão geral da arquitetura](docs/arquitetura/visao-geral.md)
- [Onde vai cada coisa](docs/arquitetura/onde-vai-cada-coisa.md)
- [Squads e ownership](docs/arquitetura/squads-e-ownership.md)
- [Pontos fortes e fracos para 4 squads](docs/arquitetura/pontos-fortes-e-fracos.md)
- [Decisões de arquitetura (ADRs)](docs/adr/)
- [Exercícios: onde isso vai?](docs/exercicios.md)
