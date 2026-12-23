# Exercícios: onde isso vai?

Casos práticos para testar se a arquitetura ficou clara, sozinho ou em grupo. Antes, vale ler a [visão geral](arquitetura/visao-geral.md).

## Casos

Responda antes de abrir a resposta.

**1. A squad Catálogo quer um botão "favoritar" nos cards de produto. Onde ele fica?**
<details><summary>Resposta</summary>

Botão e mutation em `features/catalog/favorite-product`, porque é uma ação do usuário. O botão entra no card pelo slot `actions`, composto no widget `product-grid`, e não dentro do `ProductCard`. Se "favoritos" virar uma lista com tela própria, surgem `entities/favorite` e `pages/catalog/favorites`.
</details>

**2. A squad Checkout quer mostrar o avatar do usuário no resumo do carrinho. Qual é o caminho permitido?**
<details><summary>Resposta</summary>

`widgets/checkout/cart-summary` importa `UserAvatar` de `@/entities/user`: widget → entidade é permitido. Colocar em `entities/cart/ui` exigiria uma entidade importando outra; só seria aceitável com uma API `@x` em `user`, e aqui não há motivo para isso.
</details>

**3. Surgiu a regra "frete grátis acima de R$ 200". Onde fica?**
<details><summary>Resposta</summary>

Regra de negócio pura do carrinho: `entities/cart/model`, junto de `totals.ts`, com teste unitário. Se o frete depender de CEP digitado pelo usuário e de uma API, a ação vira `features/checkout/calculate-shipping`.
</details>

**4. `remove-item` quer oferecer "desfazer" reaproveitando o botão de `add-to-cart`. Pode importar?**
<details><summary>Resposta</summary>

Não. É um cross-import na mesma camada (`features` → `features`). Há duas saídas: compor as duas features no widget `cart-summary`, ou descer a lógica compartilhada (a requisição de adicionar) para `entities/cart/api`. A demo de violação tem exatamente esse erro.
</details>

**5. Precisamos enviar um header `X-Correlation-Id` em toda requisição. Onde?**
<details><summary>Resposta</summary>

Em `shared/api/http-client.ts`. É infraestrutura, sem regra de negócio.
</details>

**6. Chegou o domínio de pedidos, com o tipo `OrderStatus`. Onde fica o tipo?**
<details><summary>Resposta</summary>

Em `entities/order/model/types.ts`. Nunca numa pasta `shared/types` global: o tipo fica junto do seu dono.
</details>

**7. A página de carrinho precisa de um banner promocional que só aparece nela. Criamos um widget?**
<details><summary>Resposta</summary>

Não. Pelo pages-first, ele fica em `pages/checkout/cart/ui` até ser reutilizado. Extrair antes gera um aviso `insignificant-slice`.
</details>

**8. Para ganhar tempo, alguém importou `@/entities/cart/model/totals` direto no header. Qual é o problema?**
<details><summary>Resposta</summary>

É um desvio da API pública: o header passa a depender de um arquivo interno, que a squad Checkout pode mover sem aviso. `calculateCartTotals` já é exportado por `@/entities/cart`. O steiger bloqueia com `no-public-api-sidestep`.
</details>

## Demo de violação

```bash
pnpm demo:violacao   # aplica demo/violacao-de-fronteira.patch
pnpm typecheck       # passa: o TypeScript não enxerga arquitetura
pnpm lint:fsd        # falha com 3 erros
pnpm demo:reverter   # desfaz
```

Os erros esperados:

1. `src/entities/product/ui/ProductCard.tsx`: *Forbidden import from higher layer "features"* (entidade importando feature).
2. `src/features/checkout/remove-item/ui/RemoveFromCartButton.tsx`: *Forbidden cross-import from slice "checkout/add-to-cart"* (feature importando feature).
3. `src/widgets/header/ui/Header.tsx`: *Forbidden sidestep of public API when importing from "@/entities/cart/model/totals"* (import sem passar pelo `index.ts`).

Num PR com essas mudanças, o CI falha no step "Fronteiras do FSD (steiger)".

## Perguntas para levar ao seu time

1. As squads são divididas por domínio de negócio ou por tela/canal? Os grupos `catalog/checkout/account` refletem isso?
2. É preciso deploy independente por squad, ou um release conjunto é aceitável?
3. Quem faria o papel da Plataforma (dona de `shared`, `app` e das entidades transversais)?
4. Os exercícios geraram divergência? Quais casos de fronteira precisariam virar ADR logo no início?
5. Os avisos `insignificant-slice` ajudam ou atrapalham? Vale manter a regra como erro?
6. O custo de aprendizado cabe no ritmo de onboarding do time?
7. Falta alguma regra que o lint deveria garantir?
