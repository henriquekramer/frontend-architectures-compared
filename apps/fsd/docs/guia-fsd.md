# Feature-Sliced Design: guia para quem está chegando

Última atualização: 28/09/2026

> Este guia explica o FSD de forma geral, sem depender deste projeto. Para ver como as regras foram aplicadas aqui, leia depois a [visão geral da arquitetura](arquitetura/visao-geral.md) e a tabela [onde vai cada coisa](arquitetura/onde-vai-cada-coisa.md).

## O que é o FSD e que problema ele resolve

O Feature-Sliced Design (FSD) é uma metodologia para organizar o código de aplicações frontend. Ele define onde cada responsabilidade fica e quem pode depender de quem. A pergunta "onde eu coloco isso?" passa a ter uma resposta previsível, igual para todo o time.

Sem uma convenção, o frontend costuma crescer em pastas genéricas (`components/`, `hooks/`, `utils/`, `services/`). Com o tempo, qualquer arquivo importa qualquer outro, a regra de negócio se espalha e mudar uma tela quebra outra. O FSD ataca isso com três ideias:

- **Camadas com direção de dependência:** o código é dividido em 6 camadas, e cada uma só pode usar as que estão abaixo dela.
- **Fatias por negócio:** dentro das camadas, o código é agrupado pelo que ele faz para o produto (carrinho, login, perfil), não pelo tipo de arquivo.
- **Fronteiras explícitas:** cada fatia expõe uma API pública, e o resto do sistema só conversa com ela por essa porta.

O FSD é agnóstico de framework: funciona com React, Vue, Angular ou Svelte, em SPA ou SSR. Este guia usa exemplos em React e TypeScript, mas as regras são as mesmas. Ele é para quem está chegando a um projeto que usa FSD e precisa entender, em uma leitura, onde as coisas estão e por quê.

## As camadas e a regra de import

O código fica em 6 camadas, e a regra que organiza tudo é uma só: **um módulo só importa de camadas abaixo da sua.**

```mermaid
flowchart TD
  app["<b>app</b><br/>Inicialização: rotas, providers, estilos globais, store raiz<br/><i>app/routes · app/setup</i>"]
  pages["<b>pages</b><br/>Uma tela por rota; compõe widgets e features<br/><i>pages/checkout</i>"]
  widgets["<b>widgets</b><br/>Blocos grandes e autônomos, reusados em várias telas<br/><i>widgets/header</i>"]
  features["<b>features</b><br/>Ações do usuário com valor de negócio (verbos)<br/><i>features/add-to-cart</i>"]
  entities["<b>entities</b><br/>Conceitos do negócio: tipos, regras, queries, UI de exibição<br/><i>entities/order</i>"]
  shared["<b>shared</b><br/>Infraestrutura sem negócio: UI kit, cliente HTTP, config, helpers<br/><i>shared/ui · shared/api</i>"]

  app --> pages --> widgets --> features --> entities --> shared

  classDef semSlices fill:#eeeeee,stroke:#888888,color:#1b1b1f
  class app,shared semSlices
```

*A seta indica a direção permitida do import. As camadas em cinza (`app` e `shared`) não têm slices, só segments. As outras são divididas em slices de negócio.*

Uma feature pode usar `entities` e `shared`, mas nunca `widgets` ou `pages`. Por isso `shared` é a camada mais estável, porque todos dependem dela e ela não depende de ninguém. E `app` é a mais volátil: depende de todas, e nenhuma depende dela.

Na prática, isso responde "quem quebra se eu mudar este arquivo?": só quem está acima. Uma versão antiga do FSD tinha uma sétima camada, `processes`, que foi descontinuada; o que ela fazia hoje vai para `features` ou `app`.

## Slices, segments e API pública

Dentro das camadas o código tem mais dois níveis: **slices**, que dividem por negócio, e **segments**, que dividem por propósito técnico. Toda slice tem uma **API pública**, um `index.ts` que é a única porta de entrada para quem está fora dela.

**Slice** é uma fatia de negócio dentro de uma camada: `entities/user`, `features/auth-by-email`, `pages/checkout`. As camadas `app` e `shared` não têm slices, porque não representam negócio. Elas vão direto para segments.

**Segment** é a divisão de uma slice pelo propósito do código:

| Segment | O que contém | Exemplo |
| --- | --- | --- |
| `ui` | Componentes e estilos | `entities/user/ui/UserAvatar.tsx` |
| `model` | Estado, regras de negócio, hooks de lógica, validação | `entities/cart/model/totals.ts` |
| `api` | Requisições, DTOs, mappers, queries | `entities/order/api/order.queries.ts` |
| `lib` | Helpers internos da slice | `features/search/lib/highlight.ts` |
| `config` | Constantes e flags de configuração | `shared/config/env.ts` |

Nomes que dizem o que o código **é**, e não **para que serve**, são evitados: `components/`, `hooks/`, `types/`, `utils/`, `helpers/`, `services/`, `store/`, `providers/`. Essas pastas viram depósito e não dizem nada sobre o negócio.

**API pública:** cada slice exporta o que é público no seu `index.ts`. De fora, só se importa por ali. Dentro da própria slice, os imports são relativos.

```ts
// De outra slice ou camada
import { LoginForm } from '@/features/auth-by-email'                      // certo
import { useLogin } from '@/features/auth-by-email/model/use-login'       // errado: pula a API pública

// Dentro de features/auth-by-email
import { useLogin } from '../model/use-login'                             // certo
```

A API pública é um contrato. A slice pode reorganizar o que tem dentro à vontade, e só uma mudança no `index.ts` afeta quem a consome.

## As regras que mais surpreendem

Quatro regras costumam gerar dúvida nas primeiras semanas. Todas existem para manter as slices independentes entre si.

**1. Slices da mesma camada não se importam.** Uma feature não importa outra feature, e um widget não importa outro widget. Quando duas precisam aparecer juntas, quem as combina é uma camada acima. Por exemplo, a page de carrinho compõe `features/change-quantity` e `features/remove-item`, sem que uma conheça a outra.

**2. Composição por slots.** Uma entidade não pode importar uma feature. Então como o card de produto (`entities/product`) mostra o botão "adicionar ao carrinho" (`features/add-to-cart`)? O card recebe um espaço vazio por props, e quem está acima o preenche:

```tsx
// entities/product/ui/ProductCard.tsx: não sabe o que vai no slot
export function ProductCard({ product, actions }: { product: Product; actions?: ReactNode }) {
  return <article>{product.name}{actions}</article>
}

// widgets/product-grid/ui/ProductGrid.tsx: compõe as duas peças
<ProductCard product={p} actions={<AddToCartButton productId={p.id} />} />
```

O mesmo card serve depois para uma lista de favoritos com outro botão, sem nenhuma mudança nele.

**3. Entidade que precisa de outra: a notação `@x`.** Às vezes uma entidade depende de outra de verdade: o carrinho precisa do tipo `Product`. Para isso a entidade dona cria uma API cruzada, `entities/product/@x/cart.ts`, que expõe só o que `cart` pode usar. O acoplamento fica explícito, pequeno e num único arquivo. Use com parcimônia: muitos `@x` indicam que as entidades estão mal recortadas.

**4. Grupos de slices.** Slices relacionadas podem ficar numa pasta de grupo, como `features/checkout/add-to-cart` e `features/checkout/remove-item`. A pasta de grupo só organiza: não tem código nem `index.ts`, e as slices dentro dela continuam sem poder se importar. Grupos ajudam quando há muitas slices, ou quando cada grupo tem um time dono.

## Onde vai cada coisa

A tabela abaixo cobre as dúvidas mais comuns. A regra por trás dela: quanto mais genérico e sem negócio, mais para baixo; quanto mais específico de uma tela ou do app inteiro, mais para cima.

| O quê | Onde | Por quê |
| --- | --- | --- |
| Tabela de rotas (path → page) | `app/routes` | Só o `app` pode conhecer todas as pages |
| Constantes e geradores de URL | `shared/routes` ou `shared/config` | Qualquer camada cria links sem importar pages |
| Guard de rota (exige login) | `app/routes` | Combina o router com a sessão, que vem de `entities` |
| Layout (header + conteúdo + footer) | `app/layouts` ou `widgets/layout` | Compõe widgets |
| Cliente HTTP (baseURL, interceptors, erros) | `shared/api` | Infraestrutura pura, usada por todos |
| Requisições de um conceito (`getOrders`) | `entities/<conceito>/api` | Pertencem ao domínio |
| Requisições de uma ação (`login`, `POST /cart`) | `features/<ação>/api` | Existem por causa da ação |
| Client gerado por OpenAPI | `shared/api` | Código gerado não tem dono de negócio |
| Instância de lib (QueryClient, i18n, store raiz) | `shared/api` ou `shared/config` | Criada uma vez, importável por todos |
| Provider de lib (`<QueryClientProvider>`) | `app` (ex.: `app/setup`) | Montar a árvore do app é papel do `app` |
| Variáveis de ambiente | `shared/config` | Um único ponto lê o ambiente |
| UI kit (Button, Input, Modal) | `shared/ui` | Sem nenhuma regra de negócio |
| UI de um conceito (UserAvatar, OrderCard) | `entities/<conceito>/ui` | Mostra dados, não executa ações |
| UI de uma ação (LoginForm, botão de comprar) | `features/<ação>/ui` | Dispara uma interação |
| Tokens de tema (cores, espaçamento) | `shared/ui` | Consumidos pelo UI kit |
| Aplicar o tema e CSS global | `app` | Afeta o app inteiro |
| Trocar o tema (botão claro/escuro) | `features/toggle-theme` | É uma ação do usuário |
| Tipo de domínio (`Order`, `User`) | `entities/<conceito>/model` | É o coração do domínio |
| DTO do backend e mapper DTO → domínio | `entities/<conceito>/api` | Detalhe de transporte, isolado do domínio |
| Tipos genéricos (`Paginated<T>`, `ApiError`) | `shared/api` ou `shared/lib` | Sem negócio |
| Props de componente | No arquivo do componente | Não precisa de pasta de tipos |
| Regra de negócio pura (cálculo de total) | `entities/<conceito>/model` | Testável sem interface |
| Validação de formulário | `features/<ação>/model` | Vive e morre com a ação |
| Helper genérico (formatar moeda, debounce) | `shared/lib` | Serviria em qualquer projeto |
| Configuração de ferramentas (Vite, ESLint, TS) | Raiz do repositório | É do build, não da aplicação |

**Na dúvida, faça estas perguntas na ordem:**

1. Configura ou inicializa o app inteiro? → `app`
2. É uma tela ligada a uma rota? → `pages`
3. É um bloco grande que junta várias peças e aparece em mais de uma tela? → `widgets`
4. É algo que o usuário **faz** (um verbo: logar, filtrar, comprar)? → `features`
5. É algo que o negócio **é** (um substantivo: pedido, usuário)? → `entities`
6. Serviria em qualquer projeto, sem saber nada do negócio? → `shared`

Se ainda não houver certeza, deixe o código dentro da page e extraia quando houver reuso real. A recomendação atual do FSD (v2.1) é justamente esse "pages-first".

## Estado, dados e integrações

O FSD não escolhe biblioteca de estado nem de requisição. Ele diz onde cada tipo de estado mora, e isso vale com Redux, Zustand, TanStack Query, SWR ou o que o projeto usar.

| Tipo de estado | Exemplos | Onde mora |
| --- | --- | --- |
| Estado do servidor (cópia local de dados remotos) | pedidos, perfil, carrinho salvo no backend | Queries em `entities/*/api`; mutations em `features/*/api` e `model` |
| Estado do cliente (só existe no navegador) | sessão, tema, preferências | `model` da slice dona |
| Estado da URL | busca, filtros, página atual | Lido e escrito pela feature responsável; a page lê e repassa |
| Estado local de tela | modal aberto, aba selecionada | No próprio componente |

Com uma store global (Redux, por exemplo), cada slice declara o seu pedaço de estado no seu `model`. O `app` só junta tudo na store raiz. Nenhuma slice mexe no estado de outra diretamente.

**Quando a infraestrutura precisa do domínio.** O cliente HTTP (`shared/api`) precisa enviar o token do usuário, mas o token vive em `entities/user`, e `shared` não pode importar nada acima dele. A saída é inversão de dependência:

1. `shared/api` expõe um ponto de configuração, algo como `configureHttpClient({ getToken, onUnauthorized })`.
2. O `app`, que pode importar qualquer camada, chama essa função na inicialização e liga as duas pontas.

O mesmo padrão resolve outros casos: logger que precisa do usuário, analytics que precisa do tenant, feature flags que dependem do plano. A regra geral: `shared` define a interface, e `app` fornece a implementação.

## Benefícios

O ganho principal é previsibilidade: qualquer pessoa sabe onde está cada coisa e o que pode quebrar quando ela muda.

- **Onboarding mais rápido.** A estrutura é a mesma em todo o projeto e documentada fora dele. Quem já viu um projeto FSD reconhece o próximo.
- **Impacto de mudança visível.** Pela camada, dá para saber quem pode depender de um arquivo: mudar algo em `pages` não afeta `entities`, e mudar algo em `shared` pode afetar todos.
- **Baixo acoplamento entre funcionalidades.** Como slices da mesma camada não se importam, uma feature nova não quebra outra por acidente.
- **Refatoração segura.** O que está atrás do `index.ts` pode ser reescrito sem mexer em quem consome a slice.
- **Regras verificáveis por ferramenta.** Linters como o steiger checam as fronteiras no CI. A arquitetura não depende de disciplina individual.
- **Menos conflito de merge.** O código fica em slices pequenas e isoladas, então pessoas diferentes raramente editam os mesmos arquivos.
- **Testes naturais por camada.** Regras de negócio em `model` são funções puras, fáceis de testar sem interface. Features e pages são testadas como o usuário as usa.
- **Vocabulário comum.** "Isso é uma feature ou um widget?" vira uma conversa com termos definidos, e não com opiniões.

## Pontos fracos, custos e armadilhas

O FSD cobra um preço em cerimônia e em decisões subjetivas. A maior parte dos problemas vem de aplicar as regras cedo demais ou pela metade.

| Ponto fraco | Como aparece | Como mitigar |
| --- | --- | --- |
| Curva de aprendizado | Nas primeiras semanas, cada arquivo novo vira uma dúvida de camada | Este guia, a heurística de perguntas e revisão de código com exemplos |
| Classificação subjetiva | "Feature ou widget?" gera discussão sem fim | Registrar os casos de fronteira em ADRs e seguir a decisão |
| Cerimônia em coisas pequenas | Uma tela simples vira cinco pastas | Pages-first: começar na page e só extrair quando houver reuso |
| Domínio espalhado | Um assunto (ex.: pedidos) fica em `pages`, `widgets`, `features` e `entities` | Grupos de slices por domínio e busca pelo nome do domínio |
| `entities` e `shared` viram gargalo | Todo mundo depende delas, e cada um adiciona um pouco | Um dono claro e revisão obrigatória nessas camadas |
| Caminhos de import longos | `@/features/checkout/add-to-cart` | Alias `@/` e autocomplete; é o preço de ser explícito |

**Armadilhas comuns:**

- **Negócio em `shared`.** `shared/lib/calculateOrderTotal` é regra de pedidos e pertence a `entities/order`. Se o nome tem um termo do domínio, não é `shared`.
- **Tudo vira feature.** Um componente que só exibe dados é `entities/*/ui` ou fica na page. Feature é uma ação com valor para o usuário.
- **Pasta global de tipos.** `shared/types` com os tipos do projeto inteiro desfaz o recorte por negócio. Cada tipo mora com seu dono.
- **Page importando page.** Se duas telas compartilham algo, esse algo desce para `widgets` ou `features`.
- **Pular a API pública "só dessa vez".** O import direto de um arquivo interno cria uma dependência que o dono da slice não sabe que existe.
- **Extrair cedo demais.** Slices usadas em um único lugar só adicionam indireção. O steiger avisa com a regra `insignificant-slice`.

O FSD também não resolve tudo: ele organiza um repositório, mas não dá deploy independente por time nem substitui um design system bem mantido.

## FSD com vários times no mesmo código

O FSD organiza o código por camada técnica, não por time. Com vários times no mesmo repositório, ele funciona bem quando vem acompanhado de três práticas.

1. **Grupos de slices por domínio.** Cada time ganha o mesmo caminho em todas as camadas: `pages/checkout`, `widgets/checkout`, `features/checkout`. Assim o dono de cada pasta fica previsível.
2. **Dono formal para as camadas de base.** `shared`, `app` e as entidades usadas por todos precisam de um responsável, em geral um time de plataforma ou uma guilda de frontend. Sem isso, surgem versões paralelas do mesmo componente.
3. **CODEOWNERS e revisão obrigatória.** O arquivo de CODEOWNERS mapeia cada grupo para o seu time, e a proteção de branch exige a aprovação do dono. Uma mudança em um `index.ts` consumido por outro time é uma mudança de contrato.

Os pontos onde os times se encontram ficam visíveis: widgets e pages que compõem features de outro time, APIs `@x` entre entidades, o header que junta tudo. Vale levá-los para a conversa de arquitetura.

**Quando o FSD sozinho não basta:**

| Situação dos times | Modelo sugerido |
| --- | --- |
| Deploy conjunto é aceitável e os times se dividem por domínio | Um app com FSD, grupos por domínio e CODEOWNERS |
| Ritmos de release diferentes, produto único | Monorepo (Nx, Turborepo) com um pacote por domínio, cada um em FSD por dentro |
| Deploy independente é obrigatório | Microfrontends com FSD por dentro; é o modelo de maior custo em infra, consistência visual e performance |

Um FSD bem aplicado deixa a migração entre esses modelos mais barata: os grupos por domínio já marcam onde cada pacote seria recortado.

## Como as regras são garantidas

O TypeScript não enxerga arquitetura: um import proibido compila normalmente. Quem garante as fronteiras é um linter de arquitetura rodando no CI, que bloqueia o PR quando uma regra é quebrada.

O linter oficial é o [steiger](https://github.com/feature-sliced/steiger), com o plugin `@feature-sliced/steiger-plugin`. As regras que mais aparecem no dia a dia:

| Regra | O que bloqueia |
| --- | --- |
| `fsd/forbidden-imports` | Import de camada acima e import entre slices da mesma camada |
| `fsd/no-public-api-sidestep` | Import de arquivo interno, pulando o `index.ts` |
| `fsd/public-api` | Slice sem API pública |
| `fsd/segments-by-purpose` | Segments com nomes genéricos (`components`, `hooks`, `utils`, `providers`, `store`, …) |
| `fsd/repetitive-naming` | A mesma palavra repetida em todas as slices de um grupo (o nome do grupo já dá o contexto) |
| `fsd/insignificant-slice` | Slice usada em um único lugar (sinal de extração prematura) |

Uma alternativa é o `eslint-plugin-boundaries`, que expressa regras parecidas dentro do ESLint.

A revisão de código cobre o que nenhuma ferramenta vê: se algo é mesmo regra de negócio, se a slice foi bem recortada, se o nome descreve o domínio. Um linter garante a forma; o time garante o sentido.

## Primeiros passos no projeto

Um roteiro para a primeira semana: primeiro ler o código pela estrutura, depois fazer uma mudança pequena seguindo as regras.

**Lendo o código**

- [ ] Abrir `src/` e identificar as 6 camadas e os grupos de domínio
- [ ] Ler a tabela de rotas em `app` e ver quais pages existem
- [ ] Escolher uma page e seguir os imports para baixo: page → widgets → features → entities → shared
- [ ] Abrir uma slice e ler só o `index.ts`: é isso que o resto do projeto enxerga
- [ ] Achar como o `app` liga a infraestrutura ao domínio (token, providers, store raiz)
- [ ] Rodar o linter de arquitetura e ler os avisos que ele já mostra

**Primeira contribuição**

- [ ] Antes de criar um arquivo, responder as 6 perguntas de "Onde vai cada coisa"
- [ ] Na dúvida entre camadas, começar dentro da page (pages-first)
- [ ] Importar outras slices só pelo `index.ts`; dentro da slice, só por caminho relativo
- [ ] Nomear segments pelo propósito (`ui`, `model`, `api`, `lib`, `config`)
- [ ] Rodar o linter de arquitetura e os testes antes de abrir o PR
- [ ] Se o PR muda o `index.ts` de uma slice de outro time, avisar e pedir revisão do dono

## Glossário e referências

| Termo | Significado |
| --- | --- |
| Camada (layer) | Um dos 6 níveis de primeiro nível em `src/`, com direção de import de cima para baixo |
| Slice | Fatia de negócio dentro de uma camada (`entities/user`, `features/login`) |
| Segment | Divisão de uma slice pelo propósito: `ui`, `model`, `api`, `lib`, `config` |
| API pública | O `index.ts` da slice: a única porta de entrada para quem está fora |
| Cross-import | Import entre slices da mesma camada; proibido |
| `@x` | API cruzada explícita que uma entidade oferece a outra |
| Grupo de slices | Pasta sem código que agrupa slices relacionadas |
| Slot | Prop (`ReactNode`, `children`) que deixa uma camada de cima injetar conteúdo numa de baixo |
| Pages-first | Começar o código na page e extrair só quando houver reuso |

**Referências oficiais**

- [Visão geral do FSD](https://feature-sliced.design/docs/get-started/overview)
- [Camadas](https://feature-sliced.design/docs/reference/layers)
- [Slices e segments](https://feature-sliced.design/docs/reference/slices-segments)
- [API pública e `@x`](https://feature-sliced.design/docs/reference/public-api)
- [Exemplo: layouts de página](https://feature-sliced.design/docs/guides/examples/page-layout)
- [Exemplo: autenticação](https://feature-sliced.design/docs/guides/examples/auth)
- [steiger, o linter oficial](https://github.com/feature-sliced/steiger)
- [eslint-plugin-boundaries](https://github.com/javierbrea/eslint-plugin-boundaries)
