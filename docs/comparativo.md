# Comparativo: FSD, monolito modular e Clean

## Resumo

- **Times divididos por domínio, com pouca regra no front:** monolito modular. Uma funcionalidade fica numa pasta só, e a dependência entre domínios é declarada e checada.
- **Muita interface compartilhada e gente trocando de time:** FSD. O vocabulário é comum e documentado fora do projeto.
- **Regra de negócio de verdade no front (preço, validações, offline):** Clean, de preferência só onde essa regra existe.

Elas não se excluem. Um monolito modular pode usar Clean dentro do módulo de preço e manter os outros simples. É uma boa combinação quando só parte do produto tem regra pesada.

## O que é igual e o que não é

As três versões têm as mesmas telas, a mesma API falsa e a mesma stack. A prova é a suíte E2E do escopo comum, com 15 testes, que roda contra as três no CI.

**A exceção:** a versão Clean tem promoções, cupom e frete, que as outras não têm. Sem regra de negócio, quase todo caso de uso seria um repasse, e a comparação mostraria só o custo do Clean ([ADR 0005](../apps/clean/docs/adr/0005-regras-de-preco-no-front.md)). Leve isso em conta ao ler os números.

## Números

| | FSD | Monolito modular | Clean |
|---|---:|---:|---:|
| Arquivos TS/TSX em `src/`, sem testes | 99 | 79 | 119 |
| Linhas nesses arquivos | 1.504 | 1.539 | 2.429 |
| Testes de unidade e integração | 51 | 65 | 137 |
| Testes E2E | 15 | 15 | 20 |
| JS principal (gzip) | 138,4 KB | 138,6 KB | 141,4 KB |

FSD e monolito têm praticamente o mesmo tamanho: a diferença está em como o código se distribui. Parte do que o Clean tem a mais é a funcionalidade extra. O bundle quase não muda, então a escolha afeta quem mantém o código, e não quem usa o produto.

## Onde fica o carrinho?

A mesma funcionalidade em cada estrutura:

```
FSD                                   Monolito modular          Clean
src/                                  src/modules/checkout/     src/
├── pages/checkout/cart               ├── pages/                ├── domain/cart
├── widgets/checkout/cart-summary     ├── components/           ├── application/cart
├── features/checkout/                ├── api/                  ├── infrastructure/cart
│   ├── add-to-cart                   ├── model/                ├── presentation/cart
│   ├── change-quantity               ├── routes.tsx            └── main/compose-checkout.ts
│   └── remove-item                   └── index.ts
└── entities/cart
```

## Critério a critério

| Critério | FSD | Monolito modular | Clean |
|---|---|---|---|
| Achar tudo de uma funcionalidade | várias camadas | uma pasta | várias camadas |
| Mudar por dentro sem avisar ninguém | dentro do slice | dentro do módulo | dentro da camada, respeitando os ports |
| Evitar acoplamento entre domínios | slices da mesma camada não se importam | grafo declarado, sem ciclos | só na revisão de código |
| Testar regra sem React nem rede | parcial | parcial | sim, com relógio e repositórios trocáveis |
| Trocar HTTP ou biblioteca de estado | parcial | parcial | sem tocar na regra |
| Curva de aprendizado | média | baixa | alta |
| Referência externa | documentação oficial | convenções do próprio time | vasta, mas pouca voltada a frontend |
| Deploy independente por time | não | não | não |

## O ponto fraco de cada uma

- **FSD:** "isso é feature ou widget?" vira discussão recorrente, e `entities` e `shared` podem virar gargalo.
- **Monolito modular:** não há especificação oficial. Sem ADRs e sem o lint, as convenções se perdem.
- **Clean:** 10 dos 15 casos de uso só repassam a chamada, e nada no lint impede um domínio de depender de outro.

## Como as fronteiras são garantidas

| Versão | Ferramenta | Exemplo do que barra |
|---|---|---|
| FSD | [steiger](https://github.com/feature-sliced/steiger) | entidade importando feature, ou import que pula o `index.ts` |
| Monolito modular | [eslint-plugin-boundaries](https://www.jsboundaries.dev) | `checkout` importando `catalog`, que fecharia um ciclo |
| Clean | eslint-plugin-boundaries, `no-restricted-globals` e `no-restricted-syntax` | domínio importando um pacote, ou lendo o relógio |

Rode `pnpm demo:violacao` em qualquer app para ver os erros.

## Leia também

Pontos fortes e fracos em detalhe: [FSD](../apps/fsd/docs/arquitetura/pontos-fortes-e-fracos.md), [monolito modular](../apps/modular-monolith/docs/arquitetura/pontos-fortes-e-fracos.md) e [Clean](../apps/clean/docs/arquitetura/pontos-fortes-e-fracos.md).
