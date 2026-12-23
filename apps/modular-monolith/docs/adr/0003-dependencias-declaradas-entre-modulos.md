# ADR 0003: dependências entre módulos declaradas e acíclicas

- **Status:** aceito
- **Data:** 2026-09-28

## Contexto

Módulos precisam usar coisas uns dos outros: o card do catálogo mostra o botão de adicionar ao carrinho. Mas dependências livres levam a ciclos e a acoplamento escondido, e disciplina não escala para 4 squads.

## Decisão

- As arestas permitidas entre módulos são uma lista explícita, `moduleDependencies`, no [`eslint.config.js`](../../eslint.config.js). Todo o resto é proibido por padrão.
- O `eslint-plugin-boundaries` 7.2 checa, no editor e no CI:
  - as dependências entre elementos (`app`, `module`, `shared`, `mocks`, `test-support`);
  - que, de fora, um módulo ou uma pasta de `shared` só se importa pelo `index.ts`;
  - que nenhum arquivo de `src/`, `mocks/` ou `test/` fica fora de um elemento (`boundaries/no-unknown-files`).
- O grafo tem que ser acíclico. `findModuleCycle`, no próprio `eslint.config.js`, procura ciclos de qualquer tamanho (`a → b → c → a`, e não só a aresta inversa) ao carregar a config. Se achar um, o lint nem roda.
- Comentários `eslint-disable` não valem em `src/`, `mocks/` e `test/` (`linterOptions.noInlineConfig`). Sem isso, qualquer squad sairia do grafo com uma linha de comentário, e o PR só pediria o review dela. Uma exceção a qualquer regra de lint entra na config, com review da Plataforma.
- Uma aresta nova passa por PR no `eslint.config.js`, com review da Plataforma, e é registrada na seção abaixo.

## Arestas aprovadas

| De | Para | Motivo | Data |
|---|---|---|---|
| `catalog` | `checkout` | o card e o detalhe do produto usam o `AddToCartButton` | 2026-09-28 |

## Consequências

- Um ciclo não entra: nem pela aresta inversa, nem por um caminho mais longo. Os dois casos têm teste em [`eslint.config.test.ts`](../../eslint.config.test.ts).
- A fronteira não se desliga por comentário, e o custo é que ninguém usa `eslint-disable` no código de produto para regra nenhuma.
- O grafo documentado é o próprio arquivo de config. Não há desenho que fique desatualizado sem ninguém perceber.
- O `eslint.config.js` vira um ponto único de decisão, e isso é aceito.
- Nota técnica: o plugin precisa do `eslint-import-resolver-typescript` para entender o alias `@/`. Sem ele, os imports com alias seriam tratados como externos e passariam sem checagem.
