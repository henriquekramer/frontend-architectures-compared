# Monolito modular com 4 squads: pontos fortes e fracos

## Resumo

O monolito modular dá a cada squad um pedaço do código com dono claro e fronteiras verificadas, sem o custo do deploy independente. Ele funciona se vier junto com três coisas: o grafo de dependências declarado e checado no CI, APIs públicas pequenas e uma Plataforma dona do shell e do `shared`. Esta demo implementa as três.

## Pontos fortes

- **Corte por domínio.** Tudo o que uma squad mantém está numa pasta só: telas, componentes, estado, chamadas à API e regras. Não é preciso atravessar o projeto para entender uma funcionalidade.
- **Autonomia dentro do módulo.** O que não está no `index.ts` é privado. Refatorar, renomear ou reorganizar por dentro não exige avisar ninguém.
- **Dependências explícitas.** O grafo entre módulos cabe num objeto do `eslint.config.js`. Qualquer pessoa descobre em segundos quem depende de quem.
- **Fronteiras checadas no editor e no CI.** Um import proibido aparece sublinhado enquanto se escreve, e o PR não passa.
- **Onboarding por módulo.** A estrutura interna é igual em todos. Quem troca de squad já sabe onde procurar.
- **Rota de evolução.** Um módulo bem isolado vira um pacote de monorepo ou um microfrontend quase sem mudar código.
- **Vocabulário do negócio.** As pastas têm os nomes que o produto usa (`catalog`, `checkout`, `account`), e não nomes técnicos.

## Pontos fracos

- **Modelo duplicado entre contextos.** `Product` (catálogo) e `CartProduct` (carrinho) representam a mesma coisa do backend, e uma mudança no formato do produto muda os dois mappers.
  *Mitigação:* a duplicação é pequena e intencional ([ADR 0002](../adr/0002-cada-contexto-com-seu-modelo.md)), e o teste do mapper do carrinho garante que ele só usa o que precisa.
- **API pública que cresce sem controle.** Exportar "por via das dúvidas" transforma internos em contrato.
  *Mitigação:* o CODEOWNERS exige a Plataforma em todo `index.ts`, e [contratos dos módulos](contratos-dos-modulos.md) lista cada export com o seu consumidor.
- **Ciclos que forçam inversão ou composição.** Quando dois módulos precisam um do outro, a solução deixa de ser um import simples.
  *Mitigação:* o grafo é uma lista de permissões, e a config recusa qualquer ciclo, de qualquer tamanho. O guia descreve as saídas (composição no shell, inversão, regra no backend).
- **O shell conhece todos os módulos.** Ele pode virar gargalo, ou um lugar para "resolver rápido" o que não cabe em lugar nenhum.
  *Mitigação:* o header só compõe peças exportadas, não lê stores, e os providers são poucos.
- **O `eslint.config.js` é ponto único de decisão.** Toda aresta nova passa pela Plataforma.
  *Mitigação:* cada aresta é registrada no [ADR 0003](../adr/0003-dependencias-declaradas-entre-modulos.md), com o motivo, e a decisão vira jurisprudência. Em troca, a fronteira não se desliga por comentário: `eslint-disable` não vale no código de produto, para regra nenhuma.
- **Convenções próprias.** O estilo não tem uma especificação oficial como a de outras metodologias, então "o certo" é o que o time combinou.
  *Mitigação:* os ADRs 0002 a 0005 e este repositório servem de referência. Casos novos viram ADR.
- **Deploy único.** Uma squad ainda depende do release das outras para ir a produção.
  *Mitigação:* nenhuma dentro deste modelo. Se isso virar um problema, é o sinal para o próximo modelo da tabela abaixo.

## Quando escolher cada modelo

| Situação | Recomendação |
|---|---|
| Deploy conjunto é aceitável e as squads são divididas por domínio de negócio | Um app com módulos por domínio, grafo declarado e CODEOWNERS (este projeto) |
| As squads precisam de ritmos de release diferentes, mas o produto é um só | Monorepo (Nx/Turborepo) com um pacote por módulo e o mesmo grafo declarado entre pacotes |
| Deploy independente é obrigatório | Microfrontends. É a opção de maior custo (infra, consistência visual, performance) |

Com o grafo e as APIs públicas bem mantidos, passar do primeiro para o segundo modelo é barato: cada módulo já é um pacote em potencial.
