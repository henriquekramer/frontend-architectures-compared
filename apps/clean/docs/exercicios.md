# Exercícios: onde isso vai?

Casos práticos para testar se a arquitetura ficou clara, sozinho ou em grupo. Antes, vale ler a [visão geral](arquitetura/visao-geral.md).

## Casos

Responda antes de abrir a resposta. Os 8 primeiros são os mesmos da versão em FSD, respondidos nesta arquitetura. Os 3 últimos são sobre as promoções.

**1. A squad Catálogo quer um botão "favoritar" nos cards de produto. Onde ele fica?**
<details><summary>Resposta</summary>

Em até 5 pastas, todas da squad Catálogo:
- `domain/catalog`, só se houver regra (por exemplo, "no máximo 50 favoritos");
- em `application/catalog`, um port `FavoritesRepository` em `ports.ts`, os casos de uso `addFavorite` e `listFavorites`, e o tipo em `use-cases.ts`;
- em `infrastructure/catalog`, o adapter `HttpFavoritesRepository`;
- em `presentation/catalog`, o botão e o hook de cache, usados pelo `ProductCard`;
- em `main/compose-catalog.ts`, a ligação.

Compare com o FSD (um slice em `features`) e com o monolito (tudo dentro de `modules/catalog`).
</details>

**2. A squad Checkout quer mostrar o avatar do usuário no resumo do carrinho. Qual é o caminho?**
<details><summary>Resposta</summary>

`presentation/cart/CartSummary.tsx` importa `UserAvatar` e `useSession` de `presentation/account`. É permitido: imports entre domínios da mesma camada são livres ([ADR 0004](adr/0004-imports-livres-entre-dominios.md)). O custo: a dependência do Checkout em relação à Conta só aparece no review, porque o lint não tem fronteira entre domínios.
</details>

**3. Surgiu a regra "frete grátis acima de R$ 200". Onde fica?**
<details><summary>Resposta</summary>

Já existe: [`domain/pricing/shipping.ts`](../src/domain/pricing/shipping.ts), usada por `priceCart` e coberta por [`price-cart.test.ts`](../src/domain/pricing/price-cart.test.ts). Mudar o limite é mudar uma constante e o teste do limite exato. Nenhuma tela muda: o carrinho e a dica da página do produto leem o resultado da mesma regra.
</details>

**4. `RemoveFromCartButton` quer oferecer "desfazer", reaproveitando o adicionar. Pode?**
<details><summary>Resposta</summary>

Pode. `presentation/cart` chama `cart.addToCart` pelo `useUseCases()`, ou reusa o hook `useAddToCart` de `queries.ts`. O Clean não tem a regra "feature não importa feature" do FSD. O que ele proíbe é a tela falar direto com o adapter.
</details>

**5. Precisamos enviar um header `X-Correlation-Id` em toda requisição. Onde?**
<details><summary>Resposta</summary>

Em [`infrastructure/http/http-client.ts`](../src/infrastructure/http/http-client.ts). Nenhuma outra camada muda, porque nenhuma outra sabe que existe HTTP.
</details>

**6. Chegou o domínio de pedidos, com o tipo `OrderStatus`. Onde fica o tipo?**
<details><summary>Resposta</summary>

Em `domain/order/order.ts`. Nunca numa pasta de tipos global. A squad dona vai criar:
- `application/order`, com `ports.ts`, `use-cases.ts` e os casos de uso;
- `infrastructure/order`, com DTO, mapper e adapter;
- `presentation/order`;
- um `compose-order.ts`, com o grupo novo em `application/use-cases.ts`;
- as linhas novas no `CODEOWNERS`.
</details>

**7. A página do carrinho precisa de um banner promocional que só aparece nela. Criamos um caso de uso?**
<details><summary>Resposta</summary>

Não. É só UI: fica em `presentation/cart`. Caso de uso só quando houver regra de negócio ou um port. Se o banner depender de uma campanha vinda do backend, aí sim: port e caso de uso.
</details>

**8. Para ganhar tempo, alguém instanciou `HttpCartRepository` direto no `CartPage`. Qual é o problema?**
<details><summary>Resposta</summary>

A tela passa a depender de HTTP. Ela deixa de poder ser testada com os fakes em memória, e troca a composition root por uma decisão local. O lint bloqueia com `A presentation não pode importar a infrastructure: peça o caso de uso por useUseCases()`. A demo de violação tem exatamente esse erro.
</details>

**9. (promoções) Surgiu a regra "cupom só vale na primeira compra". Onde fica?**
<details><summary>Resposta</summary>

A regra fica em `domain/pricing/coupon.ts`, como mais um resultado do `evaluateCoupon`, por exemplo `{ status: 'not-first-purchase' }`. A informação "é a primeira compra?" vem de fora: um port novo em `application/pricing/ports.ts` (por exemplo, `CustomerHistory`), com adapter HTTP na infraestrutura e um fake nos testes. O `findCoupon` ou o `priceCart` recebem essa informação. A tela só ganha um texto novo em `describeCouponOutcome`.
</details>

**10. (promoções) Como testar que um cupom vence exatamente num instante?**
<details><summary>Resposta</summary>

Passando o "agora" como dado. No domínio, `priceCart(cart, coupon, now)` recebe o instante: ver o teste "no instante do vencimento o cupom já está vencido" em [`price-cart.test.ts`](../src/domain/pricing/price-cart.test.ts). Na aplicação, `findCoupon` recebe `fixedClock(...)` ([`find-coupon.test.ts`](../src/application/pricing/find-coupon.test.ts)). Nenhum `vi.useFakeTimers` é necessário.
</details>

**11. (promoções) Como ficariam as promoções no FSD e no monolito modular?**
<details><summary>Resposta</summary>

- **FSD:**
  - as regras iriam para `entities/cart/model`, ou para uma entidade `pricing`;
  - a busca do cupom seria uma feature (`features/checkout/apply-coupon`);
  - a dica de frete no detalhe do produto (Catálogo) usaria a entidade do carrinho por `@x` ou por um widget que compõe as duas;
  - a data viria de `Date.now()`, a menos que alguém inventasse uma injeção, que o FSD não prevê.
- **Monolito modular:**
  - tudo ficaria em `modules/checkout/model`;
  - o catálogo usaria a dica pela API pública do checkout, pela aresta `catalog → checkout`, que já existe;
  - a data também precisaria de uma decisão própria.
- **Nas três:** a regra pura pode ser testada sem React. A diferença do Clean é tornar isso obrigatório e checado, e dar um lugar padrão para o relógio e para os fakes.
</details>

## Demo de violação

```bash
pnpm demo:violacao     # aplica demo/violacao-de-fronteira.patch
pnpm typecheck         # passa: o TypeScript não enxerga arquitetura
pnpm lint              # falha com 4 erros
pnpm test src/domain   # também falha: o relógio escondido quebra o teste de validade do cupom
pnpm demo:reverter     # desfaz
```

Os erros esperados no `pnpm lint`:

1. `src/presentation/cart/CartPage.tsx`: *A presentation não pode importar a infrastructure: peça o caso de uso por useUseCases()…* (a tela cria o adapter).
2. `src/domain/cart/totals.ts`: *O centro (domain e application) não importa pacotes: "@tanstack/react-query" é detalhe de borda…* (o domínio importa uma biblioteca de cache).
3. `src/application/catalog/list-products.ts`: *A camada application não pode importar presentation…* (a aplicação importa as URLs da tela).
4. `src/domain/pricing/coupon.ts`: *O centro não lê o relógio: receba o "agora" pelo port Clock…* (`new Date()` no lugar do `now`).

O quarto erro tem um efeito que o lint só antecipa. O teste "cupom vencido não desconta; antes do vencimento, desconta" passa a falhar, porque a regra ignora a data fixa do teste e usa a data real.

Num PR com essas mudanças, o CI falha no step "Regra de dependência (camadas e pureza do centro)".

## Perguntas para levar ao seu time

1. As squads são divididas por domínio de negócio ou por tela/canal? O código de uma squad espalhado em 5 pastas atrapalha no dia a dia?
2. É preciso deploy independente por squad, ou um release conjunto é aceitável?
3. Quem faria o papel da Plataforma, dona de `compose.ts`, `application/use-cases.ts`, `presentation/app` e `presentation/ui`?
4. Faz falta uma fronteira entre domínios no lint, como a do monolito?
5. Os casos de uso que só repassam incomodam? Vale deixar a presentation chamar o repositório direto nesses casos, ou isso abriria a porta para o resto?
6. **Quanta regra de negócio o front do seu produto tem de verdade?** Ele se parece mais com o escopo comum da Mini Loja ou com as promoções?
7. O ganho nas promoções compensaria o custo no resto? Um modelo misto (monolito modular com Clean só nos módulos de regra pesada) faria mais sentido?
8. O custo de aprendizado do vocabulário (port, adapter, composition root) cabe no ritmo de onboarding do time?
9. Falta alguma regra que o lint deveria garantir?
