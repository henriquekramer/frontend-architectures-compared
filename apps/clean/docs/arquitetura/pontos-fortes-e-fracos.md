# Clean Architecture com 4 squads: pontos fortes e fracos

## Resumo

O Clean isola bem a regra de negócio e a torna barata de testar e de reusar. Mas ele organiza o código por **camada de dependência**, e não por squad: o código de cada squad fica espalhado, e o Clean sozinho não diz nada sobre como os domínios se relacionam. Ele se paga na mesma proporção da regra de negócio que o front tem.

## O viés desta comparação

A Mini Loja tem pouca regra no front. Sem nada a mais, quase todo caso de uso seria um repasse, e a comparação mostraria só o custo do Clean. Por isso esta versão tem um escopo a mais, promoções e cupom ([ADR 0005](../adr/0005-regras-de-preco-no-front.md)), que as outras duas não têm.

Na prática:

- **No escopo comum** (catálogo, carrinho básico, conta), o Clean aparece com o seu custo e quase nenhum ganho.
- **Nas promoções**, aparece o ganho: regras que interagem, dependem de data e são reusadas por duas squads.

A recomendação é pesar o Clean conforme a quantidade de regra no front do **produto real**. Se ele se parece com a parte comum da Mini Loja, o Clean vira cerimônia. Se ele se parece com as promoções, ou vai além (elegibilidade, offline, várias fontes de dados), o Clean pesa mais do que esta versão sugere.

## Pontos fortes

- **Regras testáveis sem React nem rede.** [`price-cart.test.ts`](../../src/domain/pricing/price-cart.test.ts) cobre promoções, cupons, arredondamento, limite de frete e revalidação com funções puras: nenhum mock, nenhum render.
- **Troca de adapter de verdade.** O relógio é um port ([`Clock`](../../src/application/shared/clock.ts)): os testes fixam a data, e a validade do cupom é testável sem `vi.useFakeTimers`. Os mesmos casos de uso rodam sobre fakes em memória ([`createInMemoryUseCases`](../../test/fakes/create-in-memory-use-cases.ts)), e a tela não sabe a diferença ([`CartSummary.test.tsx`](../../src/presentation/cart/CartSummary.test.tsx)).
- **A apresentação não sabe de HTTP.** Ela recebe classes de erro com significado (`CouponExpiredError`, `ServiceUnavailableError`), e não status. A política de retry decide pela classe do erro ([`query-client.ts`](../../src/presentation/app/query-client.ts)).
- **A regra de dependência é checada por ferramenta, inclusive a pureza do centro.** O lint barra a tela importando a infraestrutura, o domínio importando um pacote e o relógio escondido ([`eslint.config.test.ts`](../../eslint.config.test.ts)).
- **Reuso entre squads pela aplicação, e não pela UI.** A página do produto (Catálogo) mostra a dica de frete chamando `pricing.freeShippingHint`, um caso de uso do Checkout ([`FreeShippingHint.tsx`](../../src/presentation/catalog/FreeShippingHint.tsx)). Nenhuma regra de frete foi copiada.
- **Troca de biblioteca contida.** TanStack Query, Zustand e React Router estão só na borda. Trocar qualquer um deles não toca o domínio nem os casos de uso.

## Pontos fracos

| Ponto fraco | Mitigação |
|---|---|
| **Casos de uso que só repassam.** 10 dos 15 ([casos de uso e ports](casos-de-uso-e-ports.md#os-repasses)). | Aceitar como custo da regra de dependência; eles são o lugar da regra quando ela aparecer. |
| **Mais arquivos e mais saltos para seguir um clique.** "Adicionar ao carrinho" passa por 6 arquivos até o HTTP. | O tour do README e a tabela [onde vai cada coisa](onde-vai-cada-coisa.md). |
| **O Zustand da sessão virou detalhe quase dispensável.** Um adapter com `localStorage` e uma lista de listeners faria o mesmo ([ADR 0006](../adr/0006-sessao-como-port-e-tema-pragmatico.md)). | Mantido pela paridade de stack entre as versões. |
| **O código de cada squad fica espalhado em até 5 pastas.** O CODEOWNERS fica longo, e os PRs atravessam as camadas. | CODEOWNERS por pasta e `compose-*.ts` por squad ([squads e ownership](squads-e-ownership.md)). |
| **Nenhuma fronteira entre domínios no lint.** O Clean não fala de domínios na mesma camada ([ADR 0004](../adr/0004-imports-livres-entre-dominios.md)). | Review. Se virar problema, emprestar o grafo declarado do monolito. |
| **Curva de aprendizado do vocabulário.** Port, adapter, porta de entrada e composition root são termos novos para muita gente. | O [guia](../guia-clean.md) e os [exercícios](../exercicios.md). |
| **Não dá autonomia de deploy.** É um build e um release, como nas outras duas. | Ver a tabela abaixo. |

## Comparação com as outras versões

| Critério | FSD | Monolito modular | Clean (esta versão) |
|---|---|---|---|
| Organização principal | camadas de UI (`pages` → `shared`) | módulos por domínio | camadas de dependência (`domain` → `main`) |
| Onde fica o código de uma squad | grupos de slices em 3 ou 4 camadas | uma pasta de módulo | até 5 pastas |
| Fronteira entre squads checada no lint | sim (slices e API pública) | sim (grafo de módulos declarado) | não (só camadas) |
| Regra de negócio isolada e testável sem UI | parcial (`entities/*/model`) | parcial (`model/` do módulo) | sim, com o relógio e os repositórios trocáveis |
| Trocar HTTP ou biblioteca de estado sem tocar a regra | parcial | parcial | sim |
| Cerimônia numa tela simples | média | baixa | alta |
| Melhor quando | o time quer um vocabulário de UI comum | as squads são por domínio e querem autonomia de pasta | o front tem regra de negócio de verdade |

As três opções não são exclusivas. Um monolito modular pode usar Clean dentro de um módulo com regra pesada, como o de preço, e manter os outros simples.
