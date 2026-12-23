# Clean Architecture no frontend: guia para quem está chegando

Última atualização: 30/09/2026

> Este guia explica Clean Architecture e arquitetura hexagonal de forma geral, sem depender deste projeto. Para ver como as ideias foram aplicadas aqui, leia depois a [visão geral da arquitetura](arquitetura/visao-geral.md) e a tabela [onde vai cada coisa](arquitetura/onde-vai-cada-coisa.md).

## Que problema isso resolve

Em muitos frontends, a regra de negócio fica misturada com o resto: um cálculo de desconto dentro de um `useEffect`, uma validação de elegibilidade dentro do componente do botão, um `fetch` no meio de um formulário. Funciona, até que:

- a mesma regra precisa aparecer em duas telas e é copiada, com diferenças;
- testar a regra exige montar o componente, simular a API e esperar o render;
- trocar a biblioteca de estado, o formato da API ou o framework obriga a mexer na regra junto.

A Clean Architecture (Robert C. Martin) e a arquitetura hexagonal, ou *ports and adapters* (Alistair Cockburn), atacam o mesmo problema com a mesma ideia: **separar o que o sistema decide do que o sistema usa para funcionar**. A regra de negócio fica no centro, sem depender de nada. Tela, HTTP, armazenamento e relógio ficam na borda, e dependem do centro, nunca o contrário.

## A regra de dependência

O desenho clássico são círculos concêntricos. A única regra que importa: **o código de dentro não conhece o código de fora**. Nenhum nome declarado num círculo externo (uma função, uma classe, um pacote) aparece num círculo interno.

```mermaid
flowchart LR
  subgraph borda["Borda"]
    ui["Apresentação<br/>React, router, cache de tela"]
    infra["Infraestrutura<br/>HTTP, storage, relógio, env"]
  end
  subgraph centro["Centro"]
    app["Aplicação<br/>casos de uso e ports"]
    domain["Domínio<br/>tipos e regras puras"]
  end
  root["Composition root<br/>liga tudo"]

  root --> ui
  root --> infra
  ui --> app
  infra --> app
  app --> domain
```

*A seta indica quem depende de quem. A composition root é o único ponto que conhece todas as camadas.*

Na prática, isso responde a pergunta "posso mudar isto sem quebrar aquilo?": mudar a borda nunca obriga a mexer no centro.

## As peças

### Domínio: tipos e regras puras

O domínio é o vocabulário do negócio e as regras que valem independentemente de tela e de backend. São tipos e funções puras: recebem dados e devolvem dados.

```ts
export type CartItem = { product: Product; quantity: number }

export function calculateCartTotals(items: CartItem[]) {
  return items.reduce(
    (totals, item) => ({
      itemCount: totals.itemCount + item.quantity,
      totalInCents: totals.totalInCents + item.product.priceInCents * item.quantity,
    }),
    { itemCount: 0, totalInCents: 0 },
  )
}
```

Nada de `fetch`, `localStorage`, `new Date()`, React ou bibliotecas. Se a regra precisa da data atual, ela a recebe como parâmetro.

### Casos de uso: o que a aplicação sabe fazer

Um caso de uso é uma operação que a tela pode pedir: "adicionar ao carrinho", "aplicar cupom", "entrar". Ele orquestra as regras do domínio e fala com o mundo externo **por interfaces**, sem saber quem as implementa.

```ts
export const findCoupon =
  ({ couponRepository, clock }: { couponRepository: CouponRepository; clock: Clock }) =>
  async (code: string) => {
    const coupon = await couponRepository.findByCode(normalizeCouponCode(code))
    if (!coupon) throw new CouponNotFoundError(code)
    if (isExpired(coupon, clock.now())) throw new CouponExpiredError(code)
    return coupon
  }
```

### Ports: as tomadas do centro

Um **port** é uma interface declarada pelo centro, do jeito que o centro precisa.

- **Porta de saída** (*driven port*): o que o centro precisa do mundo. `CartRepository`, `Clock`, `SessionStorage`.
- **Porta de entrada** (*driving port*): o que o mundo pode pedir ao centro. O conjunto dos casos de uso.

```ts
export interface CouponRepository {
  findByCode(code: string): Promise<Coupon | null>
}

export interface Clock {
  now(): number
}
```

### Adapters: o que encaixa nas tomadas

Um **adapter** implementa um port com uma tecnologia concreta. `HttpCouponRepository` implementa `CouponRepository` com `fetch`; `systemClock` implementa `Clock` com `Date.now()`; nos testes, `InMemoryCouponRepository` e `fixedClock` implementam os mesmos ports sem rede e com data fixa.

```ts
export class HttpCouponRepository implements CouponRepository {
  constructor(private readonly http: HttpClient) {}

  async findByCode(code: string) {
    try {
      return toCoupon(await this.http.request<CouponDto>(`/coupons/${code}`))
    } catch (error) {
      if (isHttpStatus(error, 404)) return null
      throw error
    }
  }
}
```

O adapter é também quem traduz: DTO do backend em tipo do domínio, status HTTP em resultado de negócio.

- **Adapters de entrada** (*driving*): quem chama o centro. No frontend, é a interface: componentes, hooks, rotas.
- **Adapters de saída** (*driven*): quem o centro chama pelos ports. HTTP, storage, relógio.

### Composition root: onde tudo se liga

Alguém precisa criar os adapters e entregá-los aos casos de uso. Esse lugar é a **composition root**: o único ponto do código que conhece o centro e a borda ao mesmo tempo.

```ts
export function compose(): UseCases {
  const http = createHttpClient({ baseUrl: '/api', getToken, onUnauthorized })
  const couponRepository = new HttpCouponRepository(http)
  return {
    pricing: { findCoupon: findCoupon({ couponRepository, clock: systemClock }) },
    // ...
  }
}
```

## Como isso muda no frontend

A Clean Architecture nasceu pensando em backend. No frontend, algumas coisas precisam de interpretação:

- **O React é um adapter de entrada.** Componentes e hooks chamam casos de uso, e não o contrário. A regra de negócio não mora no componente.
- **O cache do servidor é da apresentação.** Bibliotecas como o TanStack Query decidem quando buscar de novo, o que invalidar e como mostrar "carregando". Isso é assunto de tela. O caso de uso devolve uma `Promise`; o hook decide como cacheá-la.
- **Estado de tela não precisa passar pelo centro.** Tema, aba aberta, cupom digitado: se não tem regra de negócio, não vale criar port e caso de uso para isso.
- **Validação de formulário fica na borda.** "O e-mail é válido?" é assunto do formulário. Uma regra de elegibilidade ("este cliente pode usar este cupom?") é do domínio.
- **Router e URL são da apresentação.** O caso de uso recebe um filtro já pronto, e não os `searchParams`.
- **O texto que a pessoa lê é da apresentação.** O centro devolve classes de erro com significado (`CouponExpiredError`); a tela escolhe a mensagem.

## Injeção de dependência sem biblioteca

No frontend não é preciso um container de injeção de dependência. Duas ferramentas bastam:

1. **Funções-fábrica:** o caso de uso recebe as dependências e devolve a função pronta (`findCoupon({ couponRepository, clock })`).
2. **Contexto React:** a composition root monta o objeto com todos os casos de uso e a apresentação o lê com um hook (`useUseCases()`). Nos testes, basta passar outro objeto.

Importar um singleton direto de um módulo também funcionaria, mas faria a apresentação depender da infraestrutura por tabela, que é exatamente o que a regra proíbe.

## Como testar cada camada

| Camada | Como testar | Custo |
|---|---|---|
| Domínio | chamar a função e comparar o resultado | mínimo: sem setup, sem mock |
| Aplicação | casos de uso com fakes em memória nos ports | baixo: sem rede, relógio fixo |
| Infraestrutura | o adapter contra um servidor falso (MSW, por exemplo) | médio |
| Apresentação | renderizar com casos de uso reais sobre fakes, ou com a composition root real e um servidor falso | médio |
| Ponta a ponta | navegador real contra o build | alto |

O ganho mais visível é trocar adapters por fakes: a mesma tela pode ser testada com dados montados em memória, sem simular HTTP.

## Quando vale e quando é cerimônia

Clean Architecture tem custo: mais arquivos, mais nomes, mais saltos para seguir um clique e casos de uso que às vezes só repassam a chamada para o repositório. Ela se paga quando o front tem **regra de negócio de verdade**. Sinais:

- cálculos com várias etapas e ordem de aplicação (preço, impostos, descontos, parcelas);
- regras de elegibilidade e validações que dependem de várias informações;
- a mesma regra usada em várias telas ou por várias equipes;
- funcionamento offline, várias fontes de dados ou troca planejada de backend;
- regras que dependem de data e hora e precisam de teste confiável.

Se o front é basicamente "buscar, mostrar e enviar", o backend decide tudo e nenhum desses sinais aparece, o Clean vira cerimônia. Nesse caso, uma organização por feature ou por domínio costuma render mais.

## Erros comuns

- **Domínio anêmico:** tipos que só repetem o DTO e nenhuma regra. O domínio vira uma camada de cópia.
- **Ports genéricos demais:** um `ApiPort.get(url)` não é um port; é o `fetch` com outro nome. O port fala a língua do negócio (`findByCode`).
- **Um caso de uso por botão:** caso de uso é operação de negócio, não evento de tela. Abrir um modal não é caso de uso.
- **"Só dessa vez":** importar o adapter HTTP na tela para ganhar tempo. É o atalho que desfaz a arquitetura, por isso a regra precisa ser checada por ferramenta.
- **Relógio escondido:** `new Date()` dentro de uma regra torna o teste dependente do dia em que roda.
- **Ignorar o custo:** aplicar todas as camadas a uma tela que só lista dados. Vale a pena ser pragmático e registrar a exceção.
