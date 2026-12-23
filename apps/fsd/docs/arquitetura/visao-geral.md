# Visão geral da arquitetura

Este projeto segue o [Feature-Sliced Design](https://feature-sliced.design) v2.1. Este documento explica as regras e aponta onde cada uma aparece no código.

Se você nunca usou FSD, leia antes o [guia para quem está chegando](../guia-fsd.md), que explica a metodologia sem depender deste projeto.

## Camadas

```mermaid
flowchart TD
  app["app<br/>inicialização, rotas, providers"] --> pages["pages<br/>uma tela por rota"]
  pages --> widgets["widgets<br/>blocos grandes de UI"]
  widgets --> features["features<br/>ações do usuário (verbos)"]
  features --> entities["entities<br/>domínio do negócio (substantivos)"]
  entities --> shared["shared<br/>infraestrutura sem regra de negócio"]
```

**Regra de import:** um módulo só importa de camadas abaixo da sua. `features` pode usar `entities` e `shared`, mas nunca `widgets` ou `pages`. Assim, `shared` é a camada mais estável (todos dependem dela) e `app` a mais volátil (ela depende de todos).

| Camada | Neste projeto |
|---|---|
| `app` | `setup/` (providers e ligação do HTTP com a sessão), `routes/` (tabela de rotas e guard), `layouts/`, `styles/`, `main.tsx` |
| `pages` | catálogo, detalhe do produto, carrinho, login, perfil, 404 |
| `widgets` | grade de produtos, detalhe do produto, resumo do carrinho, header |
| `features` | buscar, filtrar, adicionar/alterar/remover do carrinho, login, logout, trocar tema |
| `entities` | `product`, `cart`, `user` |
| `shared` | `api` (HTTP, erros, QueryClient), `config` (env), `routes` (URLs), `ui` (kit e tema), `lib` (formatação) |

## Slices e segments

`pages`, `widgets`, `features` e `entities` são divididas em **slices**, cada um uma fatia de negócio (`entities/cart`, `features/checkout/add-to-cart`). `app` e `shared` não têm slices, só segments.

Dentro de um slice, o código é dividido em **segments** pelo propósito:

| Segment | Conteúdo | Exemplo |
|---|---|---|
| `ui` | componentes React | `entities/product/ui/ProductCard.tsx` |
| `model` | estado, regras, hooks de lógica | `entities/cart/model/totals.ts` |
| `api` | requisições, DTOs, mappers, queries | `entities/product/api/product.queries.ts` |
| `lib` | helpers internos | `shared/lib/format/format-currency.ts` |
| `config` | configuração | `shared/config/env.ts` |

Nomes que dizem o que o código **é** em vez de **para que serve** (`components`, `hooks`, `types`, `utils`, `providers`, `store`) são proibidos pelo steiger. Por isso o `app` usa `setup/` e não `providers/`.

## API pública

Todo slice tem um `index.ts`, e só ele pode ser importado de fora:

```ts
import { AddToCartButton } from '@/features/checkout/add-to-cart'                  // ✅
import { useAddToCart } from '@/features/checkout/add-to-cart/model/use-add-to-cart' // ❌ desvio da API pública
```

Dentro do próprio slice, os imports são relativos (`../model/use-add-to-cart`). Assim o slice pode reorganizar o que tem dentro sem quebrar quem o consome.

## Duas regras que surpreendem

**Slices da mesma camada não se importam.** `features/checkout/remove-item` não pode importar `features/checkout/add-to-cart`. Quando duas features precisam aparecer juntas, uma camada acima as compõe: é o que `widgets/checkout/cart-summary` faz com as features de quantidade e remoção.

**Composição por slots.** `entities/product/ui/ProductCard` não pode importar o botão de carrinho (seria uma entidade importando uma feature). Em vez disso, ele recebe `actions?: ReactNode`, e o widget injeta o botão:

```tsx
<ProductCard product={product} actions={<AddToCartButton productId={product.id} />} />
```

## Imports entre entidades: `@x`

O carrinho precisa do tipo `Product`. Entidades não se importam diretamente, mas o FSD permite uma API cruzada explícita: `entities/product/@x/cart.ts` expõe só o que `cart` pode usar (`Product`, `ProductDto`, `toProduct`). O acoplamento fica visível num único arquivo, que o CODEOWNERS atribui às duas squads.

## Grupos de slices

`pages`, `widgets` e `features` agrupam slices por domínio (`catalog/`, `checkout/`, `account/`). A pasta de grupo não tem código nem `index.ts`, só slices. Os grupos existem para que cada squad tenha um caminho previsível e para que o CODEOWNERS seja simples ([ADR 0002](../adr/0002-grupos-de-slices-por-dominio.md)).

## Estado

| Tipo | Ferramenta | Onde | Exemplo |
|---|---|---|---|
| Estado do servidor | TanStack Query | queries em `entities/*/api`, mutations em `features/*/api` e `model` | produtos, carrinho, `/me` |
| Estado do cliente | Zustand | `model` do slice dono | sessão (`entities/user`), tema (`features/toggle-theme`) |
| Estado da URL | search params | `features/catalog/*/model` | busca `?q=`, categoria `?category=` |

## Pages-first

A recomendação do FSD v2.1 é começar com o código dentro da page e só extrair para `widgets`, `features` ou `entities` quando houver reuso real. Esta demo extraiu mais do que o necessário para mostrar todas as camadas, e o steiger aponta isso com avisos `insignificant-slice` ([ADR 0005](../adr/0005-insignificant-slice-como-aviso.md)).

## Como as regras são garantidas

`pnpm lint:fsd` roda o steiger com a configuração recomendada, e o CI bloqueia o PR se houver erro. Entre as regras:

- `fsd/forbidden-imports`: import de camada de cima e import entre slices da mesma camada
- `fsd/no-public-api-sidestep`: import que pula o `index.ts`
- `fsd/public-api`: slice sem `index.ts`
- `fsd/segments-by-purpose`: segment com nome genérico
- `fsd/insignificant-slice` (aviso): slice usado em um só lugar
