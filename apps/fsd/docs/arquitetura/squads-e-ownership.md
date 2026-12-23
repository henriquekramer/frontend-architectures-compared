# Squads e ownership

## Quem é dono do quê

| Squad | Domínio | Caminhos |
|---|---|---|
| Catálogo | Descoberta de produtos | `pages/catalog`, `widgets/catalog`, `features/catalog`, `entities/product` |
| Checkout | Carrinho | `pages/checkout`, `widgets/checkout`, `features/checkout`, `entities/cart` |
| Conta | Identidade e sessão | `pages/account`, `features/account`, `entities/user` |
| Plataforma | Base comum | `app`, `shared`, `widgets/header`, `features/toggle-theme`, `pages/not-found`, `mocks`, configs, CI, docs |

O mapeamento está em [`.github/CODEOWNERS`](../../.github/CODEOWNERS). No CODEOWNERS a última regra que casa com o caminho vence, por isso a Plataforma é o dono padrão (`*`) e as squads vêm depois. Para o review do dono ser obrigatório, é preciso ativar a branch protection "Require review from Code Owners" no GitHub.

## Onde as squads se encontram

```mermaid
flowchart LR
  subgraph Plataforma
    header[widgets/header]
    appSetup[app/setup]
  end
  subgraph Catálogo
    grid[widgets/catalog/product-grid]
    info[widgets/catalog/product-info]
    search[features/catalog/search-products]
    product[entities/product]
  end
  subgraph Checkout
    add[features/checkout/add-to-cart]
    cart[entities/cart]
  end
  subgraph Conta
    logout[features/account/logout]
    user[entities/user]
  end

  grid --> add
  info --> add
  cart -- "@x/cart" --> product
  header --> search
  header --> cart
  header --> logout
  header --> user
  appSetup --> user
```

| Ponto de contato | O que significa na prática |
|---|---|
| Os widgets do Catálogo usam `features/checkout/add-to-cart` | O Catálogo depende da API pública do Checkout. Uma mudança em `add-to-cart/index.ts` é uma mudança de contrato para outra squad. |
| `entities/cart` usa `entities/product/@x/cart` | É o único acoplamento entre entidades, explícito num arquivo que o CODEOWNERS atribui às duas squads. |
| `widgets/header` compõe as 3 squads | Por isso é da Plataforma: nenhuma squad de produto fica com um bloco que depende de todas as outras. |
| `app/setup/configure-api.ts` liga `shared/api` à sessão de `entities/user` | Uma mudança na sessão (Conta) pode afetar o bootstrap (Plataforma). |

## Regras de convivência sugeridas

1. **Mudar um `index.ts` é mudar um contrato.** Se outra squad consome o slice, o PR precisa do review dela. O CODEOWNERS ajuda, mas só nos arquivos listados.
2. **`shared` e as entidades transversais passam pela Plataforma.** Isso evita `ButtonV2` e `ButtonNew` e mantém o UI kit coeso.
3. **Casos de fronteira viram ADR.** "Isso é feature ou widget?" é decidido uma vez, registrado em `docs/adr/` e vira jurisprudência.
4. **O lint não é opcional.** O CI bloqueia o PR; não existe "depois eu arrumo".
