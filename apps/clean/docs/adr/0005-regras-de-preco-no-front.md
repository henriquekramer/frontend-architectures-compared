# ADR 0005: regras de preço no front (escopo a mais e viés da comparação)

- **Status:** aceito
- **Data:** 2026-09-30

## Contexto

A Mini Loja tem pouca regra de negócio no front: o backend decide quase tudo. É o cenário em que o Clean mais parece cerimônia, porque quase todo caso de uso vira um repasse para o repositório. Com o escopo igual ao das outras versões, a comparação mostraria só o custo do Clean.

## Decisão

- Esta versão tem uma funcionalidade a mais, integrada ao projeto normalmente: **promoções e cupom no carrinho**.
- As regras ([`domain/pricing`](../../src/domain/pricing)):
  - frete de R$ 19,90, grátis a partir de R$ 200 depois dos descontos;
  - leve 3, pague 2 em Livros, automático;
  - cupons percentual, de valor fixo e por categoria, com mínimo e validade;
  - ordem de aplicação: soma dos itens → promoção → cupom → frete;
  - revalidação: o cupom abaixo do mínimo continua aplicado, com o motivo.
- O front calcula tudo para dar resposta instantânea. O backend só fornece a definição dos cupons e, num sistema real, revalidaria no fechamento do pedido, que está fora do escopo.
- O escopo comum continua o mesmo, e a suíte E2E do monolito roda aqui sem alteração ([ADR 0008](0008-e2e-compartilhado.md)).

## Consequências

- O ganho do Clean fica visível: regras que interagem, testadas sem React ([`price-cart.test.ts`](../../src/domain/pricing/price-cart.test.ts)); validade testável pelo port `Clock`; reuso entre squads pela porta de entrada (a dica de frete no detalhe do produto).
- A comparação com as outras versões fica assimétrica de propósito. A documentação diz isso explicitamente, e um dos [exercícios](../exercicios.md) pergunta como ficariam as promoções nas outras duas arquiteturas.
- **Simplificação da demo:** o servidor falso devolve o cupom `NATAL2025` mesmo vencido, para que quem decide a validade seja o front, pelo relógio. Uma API real provavelmente recusaria o cupom.
- Se o produto real tiver regras pesadas no front, o Clean pesa mais na decisão do que as versões sem essas regras sugerem.
