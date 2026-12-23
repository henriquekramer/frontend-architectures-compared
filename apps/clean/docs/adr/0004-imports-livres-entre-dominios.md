# ADR 0004: imports livres entre domínios da mesma camada

- **Status:** aceito
- **Data:** 2026-09-30

## Contexto

O Clean define a direção entre as camadas, mas não diz nada sobre um domínio importar outro dentro da mesma camada. Esta versão precisa disso em vários pontos: `domain/cart` usa o `Product` do catálogo, `domain/pricing` usa o `Cart`, e a página do produto (Catálogo) usa os hooks do carrinho (Checkout).

## Decisão

Seguir o Clean "de livro": imports entre domínios da mesma camada são livres, e não há `index.ts` obrigatório por domínio. O lint checa só as camadas.

Alternativas consideradas:

- **Grafo de domínios declarado e sem ciclos**, como no monolito modular: protegeria as fronteiras entre squads, mas misturaria a ideia de outra versão nesta.
- **Imports entre domínios proibidos**, com duplicação de modelos: deixaria esta versão parecida com o monolito, com mais pastas.

## Consequências

- O código é simples de escrever: basta importar o arquivo.
- Com 4 squads, nada impede um emaranhado entre domínios. O `CODEOWNERS` pega quem muda um arquivo, mas não quem passa a depender dele. Um import novo de outra squad só aparece no review ([squads e ownership](../arquitetura/squads-e-ownership.md)).
- É um achado para a comparação: sozinho, o Clean não resolve o problema das squads. Se o acoplamento entre domínios virar problema, a saída é emprestar o grafo declarado do monolito, ou organizar módulos por domínio com Clean dentro.
