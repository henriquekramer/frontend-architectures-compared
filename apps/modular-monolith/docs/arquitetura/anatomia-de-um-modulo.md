# Anatomia de um módulo

Todo módulo em `src/modules/*` tem as mesmas seis partes ([ADR 0004](../adr/0004-estrutura-interna-dos-modulos.md)). Este documento explica o que cada uma guarda, por que ela existe e o que **não** entra nela, com exemplos reais deste repositório.

```
src/modules/checkout/
├── index.ts      # o contrato com o resto do app
├── routes.tsx    # as rotas que o módulo entrega ao shell
├── pages/        # uma tela por rota
├── components/   # o resto da UI do módulo
├── api/          # a conversa com o backend
└── model/        # o que o negócio é, exige, lembra e faz
```

## A pergunta que decide

Antes de criar um arquivo, pergunte:

1. **Isto fala com o backend?** (endpoint, formato cru, cache do servidor) → `api/`
2. **Isto aparece na tela?** (JSX, CSS, textos) → `pages/` se for a tela inteira de uma rota, `components/` se for um pedaço
3. **Isto continuaria igual se eu trocasse o backend e redesenhasse a tela?** → `model/`
4. **Isto serviria em outro projeto, sem saber nada do negócio?** → nem é do módulo: vai para `shared/`

Uma forma de lembrar: o `model/` é o cérebro do módulo, o `api/` é a boca e o ouvido, e `pages/` e `components/` são o rosto.

## `index.ts`: o contrato

A única porta de entrada para quem está fora do módulo. O que ele exporta é uma promessa. O que ele não exporta pode mudar sem aviso.

- **Exemplo:** [`checkout/index.ts`](../../src/modules/checkout/index.ts) exporta só `checkoutRoutes`, `AddToCartButton` e `CartBadge`.
- **Não entra:** stores, query keys, DTOs, mappers e tipos de domínio. Os motivos estão em [contratos dos módulos](contratos-dos-modulos.md).
- **Regra:** mudar este arquivo é mudar um contrato, e o PR pede o dono do módulo e a Plataforma.

## `routes.tsx`: as telas que o módulo entrega

A lista de rotas do módulo, pronta para o shell juntar com as dos outros. As URLs vêm de [`shared/routes`](../../src/shared/routes/paths.ts). O que o módulo decide é **qual página responde a cada URL** e **quem protege o quê**.

- **Exemplo:** [`account/routes.tsx`](../../src/modules/account/routes.tsx) associa `/login` à `LoginPage` e coloca `/conta` dentro do `RequireAuth`.
- **Não entra:** layout, header ou providers. Isso é do shell (`src/app`).

## `pages/`: uma tela por rota

O componente que uma rota renderiza. Ele monta a tela com componentes do módulo e lê o que vem da URL (params, search params).

- **Exemplos:** [`CatalogHomePage`](../../src/modules/catalog/pages/CatalogHomePage.tsx) lê `?q=&category=` e passa os filtros para a grade. [`CartPage`](../../src/modules/checkout/pages/CartPage.tsx) só coloca o título e o resumo do carrinho.
- **Não entra:** regra de negócio nem chamada à API. A página compõe, e quem calcula e busca são o `model/` e o `api/`.
- **Dica:** uma página costuma ser curta. Se ela cresceu, provavelmente tem um componente escondido dentro dela.

## `components/`: o resto da UI

Tudo o que é visual e não é uma tela inteira. A maioria é privada. Alguns são exportados pelo `index.ts` porque outro módulo, ou o shell, precisa deles.

- **Privados:** [`ProductCard`](../../src/modules/catalog/components/ProductCard.tsx), [`CartItemRow`](../../src/modules/checkout/components/CartItemRow.tsx), [`LoginForm`](../../src/modules/account/components/LoginForm.tsx).
- **Exportados:** [`AddToCartButton`](../../src/modules/checkout/components/AddToCartButton.tsx) (o catálogo usa), [`UserMenu`](../../src/modules/account/components/UserMenu.tsx) (o header usa).
- **Não entra:** componentes genéricos, que não sabem nada do negócio (`Button`, `Input`, `Spinner`). Esses vivem em `shared/ui`.
- **Regra:** um componente pode usar os hooks do `api/` e as regras do `model/` do próprio módulo, mas não guarda a regra dentro de si. O `CartItemRow` mostra o total da linha chamando `calculateLineTotal`, em vez de multiplicar preço por quantidade no JSX.

## `api/`: a conversa com o backend

Tudo o que depende de **como** o backend responde: endpoints, formato cru dos dados e o cache do estado do servidor.

| Arquivo | Papel | Exemplo |
|---|---|---|
| `*.dto.ts` | o formato cru que o backend manda (aqui, snake_case) | [`product.dto.ts`](../../src/modules/catalog/api/product.dto.ts) |
| `*.mapper.ts` | traduz o DTO no tipo do `model/` | [`cart.mapper.ts`](../../src/modules/checkout/api/cart.mapper.ts): `CartDto` → `Cart` |
| `*.queries.ts` | leituras (TanStack Query) e as query keys, que são privadas | [`product.queries.ts`](../../src/modules/catalog/api/product.queries.ts) |
| `*.mutations.ts` | escritas, que gravam a resposta no cache | [`cart.mutations.ts`](../../src/modules/checkout/api/cart.mutations.ts) |

- **Não entra:** regra de negócio. Se o parcelamento dependesse de uma chamada, a chamada ficaria aqui, e o cálculo continuaria no `model/`.
- **Por que o mapper existe:** ele é a fronteira entre "o que o backend manda" e "o que o módulo usa". Se o backend mudar um nome de campo, só o DTO e o mapper mudam, e o resto do módulo nem percebe.

## `model/`: o que o negócio é, exige, lembra e faz

Tudo o que o módulo **sabe sobre o negócio** e que continuaria valendo com outro backend ou outra tela.

| O que é | Exemplo neste repositório |
|---|---|
| **Tipos do domínio:** o vocabulário do módulo | [`catalog/model/types.ts`](../../src/modules/catalog/model/types.ts) (`Product`), [`checkout/model/types.ts`](../../src/modules/checkout/model/types.ts) (`CartProduct`, `Cart`) |
| **Regras puras:** dados entram, dados saem, sem React e sem fetch | [`totals.ts`](../../src/modules/checkout/model/totals.ts) (subtotal e itens), [`installments.ts`](../../src/modules/catalog/model/installments.ts) (parcelamento) |
| **Estado do cliente:** o que só existe no navegador | [`session-store.ts`](../../src/modules/account/model/session-store.ts) (token e usuário da sessão) |
| **Validação:** o que o negócio exige de um dado | [`login-schema.ts`](../../src/modules/account/model/login-schema.ts) (e-mail válido, senha com pelo menos 6 caracteres) |
| **Regras sobre a URL:** como o estado vive na barra de endereço | [`search-params.ts`](../../src/modules/catalog/model/search-params.ts) (busca vazia remove o `?q=`, buscar preserva a categoria) |
| **Comandos:** ações com nome de negócio | [`session.ts`](../../src/modules/account/model/session.ts) (`endSession`), [`use-logout.ts`](../../src/modules/account/model/use-logout.ts) (sair) |

### Tipo de domínio × DTO

O DTO (`api/`) é o formato **do backend**. O tipo de domínio (`model/`) é o formato **que o módulo quer usar**. O `ProductDto` tem `price_in_cents`, e o `Product` tem `priceInCents`. O backend manda o produto completo dentro do carrinho, e o `CartProduct` fica só com id, nome, preço e imagem. O mapper traduz um no outro, e do mapper em diante tudo usa o tipo do `model/`.

### Estado do servidor × estado do cliente

- **Estado do servidor** é uma cópia de algo que mora no backend: produtos, carrinho, `/me`. Ele fica no cache do TanStack Query, em `api/`.
- **Estado do cliente** só existe no navegador: a sessão, uma preferência. Ele fica numa store, em `model/`.

### O que não entra no `model/`

- chamadas HTTP, DTOs, mappers, queries e mutations → `api/`;
- JSX, CSS e textos de tela → `components/` ou `pages/`;
- o que é genérico e serviria em outro projeto → `shared/`. `formatCurrency` está em `shared/lib` porque "dinheiro em reais" não é regra do carrinho, e "o total é preço × quantidade" é.

### Regras puras × comandos: uma nuance

A regra "o `model/` não depende do backend" vale para o **conceito**, não para cada import:

- **Regras puras** (`totals`, `installments`, os schemas) não podem depender de React, fetch ou DTO. São as mais importantes de proteger e as mais fáceis de testar: [`totals.test.ts`](../../src/modules/checkout/model/totals.test.ts) roda em milissegundos.
- **Comandos** existem justamente para coordenar peças técnicas sob um nome de negócio. O `endSession` limpa a store e remove a query `/me` do cache, e o `use-logout` navega antes de encerrar a sessão. Eles usam o router e o cache, mas continuam no `model/`, porque o que eles representam ("encerrar a sessão", "sair") é uma ação do negócio.

Se uma regra pura precisar de algo do backend, ela se divide: a busca vai para `api/`, e o cálculo continua puro no `model/`.

## Casos de fronteira

| Dúvida | Onde fica | Por quê |
|---|---|---|
| Um hook que junta uma query e uma regra (ex.: "o carrinho tem frete grátis?") | `model/` | É uma pergunta do negócio. Ele usa o hook do `api/` e a regra pura do `model/`. |
| Uma constante de negócio (ex.: parcela mínima de R$ 50) | `model/`, junto da regra que a usa | Ela é parte da regra, não configuração. |
| Uma constante técnica (ex.: URL base da API) | `shared/config` | Não é do domínio. |
| Um texto de erro vindo do backend | `api/` repassa, `components/` mostra | Nenhuma regra decide o texto. |
| Um formato de exibição do domínio (ex.: "ou 10x de R$ 12,99 sem juros") | `components/` (`ProductPrice`) | A **regra** do parcelamento está no `model/`. A **frase** é apresentação. |

## Veja também

- [Onde vai cada coisa](onde-vai-cada-coisa.md): a tabela com um exemplo real por responsabilidade
- [Contratos dos módulos](contratos-dos-modulos.md): o que cada `index.ts` exporta e para quem
- [ADR 0004](../adr/0004-estrutura-interna-dos-modulos.md): a decisão da estrutura interna padrão
