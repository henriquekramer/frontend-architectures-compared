# ADR 0001: adotar Clean Architecture com camadas no topo

- **Status:** aceito
- **Data:** 2026-09-30

## Contexto

No cenário deste projeto, quatro squads trabalham no mesmo frontend. O repositório compara três arquiteturas com a mesma Mini Loja: Feature-Sliced Design, monolito modular por domínio e Clean / hexagonal. Para a comparação ser útil, as três precisam representar ideias distintas.

O Clean poderia ser aplicado de duas formas: com as camadas no topo (`domain`, `application`, `infrastructure`, `presentation`), cada domínio distribuído dentro delas; ou com módulos por domínio e Clean dentro de cada um. A segunda ficaria parecida demais com o monolito modular.

## Decisão

- Clean "puro": as camadas ficam no topo de `src/` (`domain`, `application`, `infrastructure`, `presentation` e `main`), e os domínios (`catalog`, `cart`, `pricing`, `account`) são subpastas dentro delas.
- Regra de dependência: o centro (`domain`, `application`) não importa as bordas nem nenhum pacote externo, e não usa globais de ambiente nem o relógio. A `presentation` nunca importa a `infrastructure`. Só o `main` conhece tudo. A tabela completa está na [visão geral](../arquitetura/visao-geral.md#regra-de-dependência).
- A regra é checada pelo ESLint no editor e no CI: `eslint-plugin-boundaries` para as camadas e os pacotes, e `no-restricted-globals` e `no-restricted-syntax` para a pureza do centro. O `boundaries/dependencies` precisa de `checkAllOrigins: true`: sem essa opção, o plugin ignora pacotes externos, e o domínio poderia importar React sem erro. Isso está coberto por [`eslint.config.test.ts`](../../eslint.config.test.ts).

## Consequências

- A regra de negócio fica isolada, testável sem React nem rede, e protegida por ferramenta.
- O código de cada squad fica espalhado por até 5 pastas ([squads e ownership](../arquitetura/squads-e-ownership.md)).
- Há casos de uso que só repassam a chamada: é o custo da regra de dependência neste escopo.
- O TypeScript não enxerga a arquitetura: sem o lint, as violações compilam (rode `pnpm demo:violacao`).
