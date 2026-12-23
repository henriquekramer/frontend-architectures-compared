# Squads e ownership

## Quem é dono do quê

| Squad | Domínio | Caminhos |
|---|---|---|
| Catálogo | Descoberta de produtos | `src/modules/catalog` |
| Checkout | Carrinho | `src/modules/checkout` |
| Conta | Identidade e sessão | `src/modules/account` |
| Plataforma | Base comum | `src/app` (shell, header, 404), `src/shared`, `mocks`, `e2e`, configs, CI e docs |

O mapeamento está em [`.github/CODEOWNERS`](../../.github/CODEOWNERS). No CODEOWNERS, a última regra que casa com o caminho vence. Por isso a Plataforma é o dono padrão (`*`), e as squads vêm depois. Duas regras merecem atenção:

- o `index.ts` de cada módulo tem **dono duplo** (a squad e a Plataforma), porque mudar esse arquivo é mudar um contrato;
- o `eslint.config.js` é da Plataforma, porque é onde vive o grafo de dependências entre módulos.

Para o review do dono ser obrigatório, é preciso ativar a branch protection "Require review from Code Owners" no GitHub.

## Onde os módulos se encontram

```mermaid
flowchart LR
  subgraph Plataforma
    header[app/layout/Header]
    configureApi[app/setup/configure-api]
  end
  subgraph Catálogo
    card[ProductCard / ProductInfo]
    search[SearchBox]
  end
  subgraph Checkout
    add[AddToCartButton]
    badge[CartBadge]
  end
  subgraph Conta
    menu[UserMenu]
    session[getSessionToken / endSession]
  end

  card --> add
  header --> search
  header --> badge
  header --> menu
  configureApi --> session
```

| Ponto de contato | O que significa na prática |
|---|---|
| `catalog → checkout` (`AddToCartButton`) | É a única aresta entre módulos de domínio. Mudar a API do botão é mudar um contrato para o Catálogo, e o PR precisa do review das duas squads. |
| O header | É da Plataforma porque compõe os três domínios. Se ficasse num módulo, esse módulo dependeria de todos os outros. |
| `app/setup/configure-api.ts` | Liga o cliente HTTP à sessão do `account`. Uma mudança na sessão (Conta) pode afetar o bootstrap (Plataforma). |
| O contrato de URLs (`shared/routes`) | Uma rota nova de qualquer squad exige uma linha num arquivo da Plataforma. |

## Regras de convivência sugeridas

1. **Mudar um `index.ts` é mudar um contrato.** Se outro módulo consome o export, o PR atualiza os consumidores e passa pelo review da Plataforma.
2. **Uma nova aresta no grafo é decisão de arquitetura.** Ela entra em `moduleDependencies` e na seção "Arestas aprovadas" do [ADR 0003](../adr/0003-dependencias-declaradas-entre-modulos.md).
3. **`shared` só recebe o que não sabe nada do negócio.** Ser usado por dois módulos não é motivo para ir para `shared`.
4. **Nenhum módulo lê ou escreve o estado de outro.** Quem precisa de algo pede um comando ou um hook de leitura ao dono.
5. **O lint não é opcional.** O CI bloqueia o PR; não existe "depois eu arrumo".
