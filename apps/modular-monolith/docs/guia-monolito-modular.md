# Monolito modular por domínio: guia para quem está chegando

Última atualização: 28/09/2026

> Este guia explica o monolito modular de forma geral, sem depender deste projeto. Para ver como as regras foram aplicadas aqui, leia depois a [visão geral da arquitetura](arquitetura/visao-geral.md) e a tabela [onde vai cada coisa](arquitetura/onde-vai-cada-coisa.md).

## O que é e que problema resolve

Um monolito modular é **um app, um build e um deploy, dividido em módulos de negócio que só se comunicam por uma porta pública**. Por dentro, cada módulo é quase um sistema à parte. Por fora, tudo continua sendo uma aplicação só.

O problema que ele ataca é conhecido. Sem fronteiras, o frontend cresce em pastas genéricas (`components/`, `hooks/`, `services/`), e com o tempo qualquer arquivo importa qualquer outro. A regra de negócio se espalha, ninguém sabe quem é dono de quê, e mudar uma tela quebra outra que nem parecia relacionada.

Três ideias resolvem isso:

- **Corte vertical por domínio.** O primeiro nível de pastas é o negócio (pedidos, faturamento, clientes), e não o tipo de arquivo. Tudo o que é de "pedidos" mora junto: telas, componentes, estado, chamadas à API e regras.
- **Encapsulamento com API pública.** Cada módulo tem uma porta de entrada (`index.ts`). O resto é privado e pode mudar sem avisar ninguém.
- **Dependências explícitas e sem ciclos.** Um módulo pode usar outro, mas só se essa dependência estiver declarada, e nunca nos dois sentidos.

O que ele **não** é: não é microsserviço nem microfrontend. Não há rede nem deploy separado entre os módulos. As fronteiras são de código, garantidas por ferramenta, e não por infraestrutura.

## De onde vem

Diferente de metodologias com documentação oficial, o monolito modular é um **estilo** que foi se consolidando a partir de várias fontes:

- **DDD (Domain-Driven Design), de Eric Evans:** a ideia de *bounded context*, a fronteira dentro da qual um termo tem um significado só. "Produto" no catálogo e "produto" no carrinho podem ser coisas diferentes ([Martin Fowler explica](https://martinfowler.com/bliki/BoundedContext.html)).
- **Simon Brown**, que popularizou o termo *modular monolith* como alternativa a partir direto para microsserviços.
- **Shopify**, que quebrou o seu monolito em componentes com fronteiras e criou o [Packwerk](https://github.com/Shopify/packwerk) para checá-las.
- **Spring Modulith**, que traz o estilo para o ecossistema Java.
- **No frontend:** as [*module boundaries* do Nx](https://nx.dev/features/enforce-module-boundaries), o [`eslint-plugin-boundaries`](https://www.jsboundaries.dev) e o [`dependency-cruiser`](https://github.com/sverweij/dependency-cruiser).

A consequência prática: **não existe uma especificação oficial**. Os princípios abaixo são consenso, mas os detalhes (a estrutura interna de um módulo, o que vai para `shared`) são convenções que o time define e registra em ADRs.

## Os princípios

1. **O módulo é uma capacidade de negócio.** Ele é cortado pelo que faz para o produto (faturamento, pedidos), e não por camada técnica. Se o nome do módulo não aparece nas conversas com o produto, provavelmente o corte está errado.
2. **A API pública é o contrato.** O `index.ts` diz o que o módulo oferece. Quem está fora só importa dele. O que não está lá é detalhe de implementação.
3. **As dependências são declaradas e acíclicas.** "Pedidos usa clientes" está escrito em algum lugar e é checado. Se `A → B` existe, `B → A` é proibido. Um ciclo significa que os dois módulos são, na prática, um só.
4. **Cada módulo é dono dos seus dados.** No backend, isso seria um schema de banco por módulo. No frontend, são as queries, as chaves de cache e as stores: só o dono escreve nelas.
5. **Cada contexto tem o seu próprio modelo.** Dois módulos podem representar o mesmo conceito de formas diferentes, cada um com o que precisa. Duplicar um tipo pequeno é preferível a acoplar dois módulos.
6. **Um módulo, um dono.** O mapa de módulos acompanha o mapa de times (lei de Conway). Um time pode ter vários módulos, mas um módulo não tem dois donos.
7. **O compartilhado é só infraestrutura.** A pasta `shared` tem UI kit, cliente HTTP, formatação e config: nada que saiba o que é um pedido.
8. **O shell compõe, os módulos contribuem.** Uma raiz de composição (o shell, ou `app`) monta rotas, providers e layout com as peças que cada módulo entrega. O shell pode depender de todos, e nenhum módulo depende dele.
9. **As fronteiras são checadas por ferramenta.** Sem isso, o monolito modular volta a ser um monolito comum em poucos meses.
10. **Um módulo pode ser extraído.** Se ele estiver bem isolado, vira um pacote de monorepo ou um microfrontend quase sem mudar código.

## Anatomia de um módulo

A organização interna é convenção do time. Uma estrutura comum, igual em todos os módulos:

```
src/modules/billing/
├── index.ts      # API pública
├── routes.tsx    # rotas que o módulo entrega ao shell
├── pages/        # um componente por rota
├── components/   # o resto da UI
├── api/          # o que fala com o backend: DTOs, mappers, queries, mutations
└── model/        # domínio sem backend: tipos, regras, stores, validações
```

```ts
// src/modules/billing/index.ts: tudo o que o resto do app pode usar
export { billingRoutes } from './routes'
export { InvoiceStatusBadge } from './components/InvoiceStatusBadge'
export { useHasOverdueInvoices } from './model/use-has-overdue-invoices'
```

Ter a mesma estrutura em todos os módulos barateia a troca de time: quem conhece um módulo sabe onde procurar em qualquer outro. Dentro do módulo, tudo é livre, com imports relativos. A fronteira só existe **entre** módulos.

## Como os módulos conversam

**1. Chamada pela API pública.** É o caso padrão: um módulo usa o que outro exporta, com a dependência declarada.

```tsx
// modules/orders/components/OrderSummary.tsx
import { InvoiceStatusBadge } from '@/modules/billing' // aresta declarada: orders → billing
```

Use quando a aresta não cria ciclo e a dependência faz sentido de forma permanente.

**2. Composição no shell.** Um bloco que junta peças de vários módulos (um header, um dashboard) fica no shell, que pode importar todos.

```tsx
// app/layout/Header.tsx
import { CustomerMenu } from '@/modules/customers'
import { OrdersShortcut } from '@/modules/orders'

export const Header = () => (
  <header>
    <OrdersShortcut />
    <CustomerMenu />
  </header>
)
```

Use quando o bloco pertence a vários domínios ao mesmo tempo. Colocar esse bloco num módulo faria esse módulo depender de todos os outros.

**3. Inversão de dependência.** A infraestrutura (ou um módulo "de baixo") declara o que precisa, e o shell fornece.

```ts
// shared/api/http-client.ts: não conhece nenhum módulo
export function configureHttpClient(config: { getToken: () => string | null }) { /* … */ }

// app/setup/configure-api.ts: o shell liga as pontas
configureHttpClient({ getToken: getCustomerToken }) // getCustomerToken vem de @/modules/customers
```

Use quando a dependência direta iria na direção proibida (por exemplo, `shared` precisando de um módulo) ou criaria um ciclo.

**4. Eventos.** Um módulo publica "algo aconteceu", e quem se interessa reage, sem que um conheça o outro.

```ts
// shared/lib/events.ts
type Listener = () => void
const listeners = new Map<string, Listener[]>()
export const on = (name: string, fn: Listener) => listeners.set(name, [...(listeners.get(name) ?? []), fn])
export const emit = (name: string) => listeners.get(name)?.forEach((fn) => fn())
```

Use com parcimônia: eventos escondem o fluxo, e fica difícil saber quem reage a quê. Só valem quando o acoplamento direto é pior, por exemplo quando vários módulos precisam reagir ao mesmo fato.

## Quando um módulo precisa de dados de outro

É a situação mais comum no dia a dia: o módulo de pedidos precisa saber se o cliente é VIP, e esse dado é do módulo de clientes. Há quatro formas, da mais simples para a mais desacoplada.

**1. API pública só de leitura.** O dono exporta hooks e comandos com nome de negócio, e nunca a store:

```ts
// modules/customers/index.ts
export { useIsVip } from './model/use-is-vip'   // leitura
export { signOut } from './model/sign-out'      // comando
// customer-store.ts NÃO é exportado
```

Quem está fora nunca escreve no estado do dono. Assim o dono pode trocar a forma do estado (ou a biblioteca) sem quebrar ninguém.

**2. Props vindas de quem compõe.** O componente recebe o valor e nem sabe de onde ele vem:

```tsx
<OrderSummary orderId={id} isVip={isVip} /> // quem monta a tela lê de customers e repassa
```

É bom para componentes que devem continuar "burros", mas fica verboso se o valor precisa atravessar muitos níveis.

**3. Inversão pelo shell.** O módulo declara o que precisa, na linguagem dele, e o shell preenche:

```tsx
// modules/orders/index.ts
export { OrdersViewerProvider } from './model/viewer-context' // { isVip: boolean }

// app/setup/ModuleBindings.tsx: só o shell conhece os dois lados
<OrdersViewerProvider value={{ isVip: useIsVip() }}>{children}</OrdersViewerProvider>
```

O módulo de pedidos não depende do de clientes, e nos testes recebe um valor falso.

**4. A regra fica no backend.** Se o preço muda para clientes VIP, o mais simples é o backend já responder o preço certo, porque o token vai em toda requisição. O frontend nem precisa saber quem é VIP.

| Situação | Forma |
|---|---|
| Precisa ler algo de outro módulo, e a aresta não cria ciclo | 1. API pública |
| É só um valor, num componente que deve ficar "burro" | 2. Props |
| A aresta direta criaria ciclo, ou o módulo deve ficar independente | 3. Inversão pelo shell |
| É regra de negócio que depende do usuário | 4. Backend |
| Precisa **reagir** a algo de outro módulo (limpar um cache no logout, por exemplo) | callback ou evento exposto pelo dono e ligado no shell |

## O que é compartilhado

`shared` guarda só infraestrutura. Para componentes, a pergunta que decide é: *"este componente sabe o que é X do negócio?"*

| O componente… | Vai para |
|---|---|
| não sabe nada do negócio e serviria em outro projeto (`Button`, `Modal`, `Spinner`) | `shared/ui` |
| conhece o domínio e outro módulo usa (`InvoiceStatusBadge`) | fica com o módulo dono e é exportado pela API pública |
| conhece o domínio e só o próprio módulo usa | fica com o dono, privado |

**Ser usado por dois módulos não é motivo para ir para `shared`.** Mover para lá um componente que conhece o domínio é o caminho mais rápido para `shared` virar depósito, com `OrderCardV2` sem dono. Um componente sobe para `shared/ui` quando pode ser generalizado sem carregar regra de negócio.

O **shared kernel** (um modelo de domínio compartilhado por dois ou mais módulos) existe no DDD, mas é uma exceção deliberada: exige acordo formal entre os times donos, porque qualquer mudança nele afeta todos. Na dúvida, cada módulo fica com o seu modelo.

## Antipadrões

| Antipadrão | Sintoma | Correção |
|---|---|---|
| **Ciclo entre módulos** | `orders` importa `billing`, e `billing` importa `orders` | escolher um sentido; o outro vira composição no shell ou inversão |
| **Módulo "Deus"** | um módulo que todos importam e que cresce sem parar (`common`, `core`) | separar o que é infraestrutura (vai para `shared`) do que é domínio (vai para o dono de verdade) |
| **`shared` como depósito** | componentes e tipos de negócio em `shared` "porque dois usam" | devolver ao módulo dono e exportar pela API pública |
| **API pública inchada** | `index.ts` exportando quase tudo, "por via das dúvidas" | exportar só o que tem consumidor real; o resto é interno |
| **Estado de outro módulo** | um módulo importando a store ou a query key de outro | o dono expõe um hook de leitura ou um comando com nome de negócio |
| **Módulo por camada técnica** | `modules/components`, `modules/services`, `modules/hooks` | cortar por domínio; a divisão técnica fica dentro de cada módulo |

## Como garantir as fronteiras

Disciplina não basta. Com vários times, alguém sempre vai "só importar esse arquivo, rapidinho", e cada exceção vira precedente. Uma ferramenta precisa checar, no editor e no CI, três coisas:

1. **O grafo permitido:** quem pode importar quem.
2. **A entrada:** de fora, só pelo `index.ts`.
3. **Nada fora de um módulo:** todo arquivo pertence a algum elemento conhecido.

Um exemplo genérico com o `eslint-plugin-boundaries`:

```js
// eslint.config.js (trecho)
settings: {
  'import/resolver': { typescript: { project: './tsconfig.json' } }, // entende o alias @/
  'boundaries/elements': [
    { type: 'app', pattern: 'src/app' },
    { type: 'module', pattern: 'src/modules/*', capture: ['name'] },
    { type: 'shared', pattern: 'src/shared/*' },
  ],
},
rules: {
  'boundaries/dependencies': ['error', {
    default: 'disallow',
    policies: [
      { from: { element: { type: 'app' } }, allow: { to: { element: { type: ['module', 'shared'] } } } },
      { from: { element: { type: 'module' } }, allow: { to: { element: { type: 'shared' } } } },
      // a única aresta entre módulos: orders → billing
      {
        from: { element: { type: 'module', captured: { name: 'orders' } } },
        allow: { to: { element: { type: 'module', captured: { name: 'billing' } } } },
      },
    ],
  }],
},
```

Um detalhe que costuma passar despercebido: sem um resolver TypeScript, o plugin não entende aliases como `@/`. Ele trata esses imports como pacotes externos e **não checa nada**. Confira sempre que um import proibido de fato gera erro.

## Quando usar e como evoluir

**Faz sentido quando:**

- vários times trabalham no mesmo frontend;
- os domínios de negócio são claros o bastante para virar módulos;
- um release conjunto é aceitável.

**Não faz sentido quando:**

- é um time pequeno, num produto com um domínio só (a cerimônia não se paga);
- cada time precisa, obrigatoriamente, de deploy independente.

**Evolução natural:**

| Passo | O que muda | Custo |
|---|---|---|
| Módulo numa pasta | nada: é o ponto de partida | baixo |
| Pacote num monorepo (Nx, Turborepo) | cada módulo tem `package.json`, build e testes próprios; o grafo vira dependências entre pacotes | médio: ferramentas de monorepo, versionamento interno |
| Microfrontend | cada módulo tem deploy próprio e é carregado em tempo de execução | alto: infraestrutura, consistência visual, performance, contratos em tempo de execução |

Cada passo só vale quando o anterior deixou de atender. Um monolito modular bem mantido torna o próximo passo barato, porque as fronteiras já existem.

## Glossário

| Termo | Significado |
|---|---|
| **Módulo** | uma capacidade de negócio com código próprio, dono próprio e API pública |
| **API pública** | o `index.ts` do módulo: a única porta de entrada para quem está fora |
| **Aresta** | uma dependência permitida de um módulo para outro |
| **Grafo de dependências** | o conjunto das arestas; num monolito modular saudável, ele não tem ciclos |
| **Shell** | a raiz de composição (`app`): monta rotas, providers e layout com as peças dos módulos |
| **Bounded context** | a fronteira, no DDD, dentro da qual um termo do negócio tem um significado só |
| **Shared kernel** | um modelo de domínio compartilhado de propósito por mais de um módulo, com acordo entre os donos |
| **Inversão de dependência** | quem precisa de algo declara a interface, e quem está acima fornece a implementação |

## Para ir além

- [Bounded Context](https://martinfowler.com/bliki/BoundedContext.html), por Martin Fowler
- [Modular Monolith with DDD](https://github.com/kgrzybek/modular-monolith-with-ddd), um exemplo completo e muito comentado (backend, .NET)
- [Deconstructing the Monolith](https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity), sobre como a Shopify dividiu o seu monolito
- [Spring Modulith](https://spring.io/projects/spring-modulith), o estilo aplicado no ecossistema Java
- [JS Boundaries](https://www.jsboundaries.dev), a documentação do `eslint-plugin-boundaries`
