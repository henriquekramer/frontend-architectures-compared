# ADR 0001: adotar Feature-Sliced Design no frontend

- **Status:** aceito
- **Data:** 2026-09-28

## Contexto

No cenário deste projeto, quatro squads trabalham no mesmo frontend. Sem uma convenção de onde cada responsabilidade fica, o código tende a se acoplar entre domínios e o custo de mudança cresce com o número de pessoas.

## Decisão

Adotar o FSD v2.1 (camadas `app`, `pages`, `widgets`, `features`, `entities`, `shared`), com a regra de import checada pelo steiger no CI.

## Consequências

- Todos os slices seguem a mesma estrutura e têm fronteiras verificáveis.
- Há curva de aprendizado e casos de fronteira subjetivos, que exigem ADRs e uma instância que decida.
- O FSD não resolve deploy independente entre squads (ver [pontos fortes e fracos](../arquitetura/pontos-fortes-e-fracos.md)).
