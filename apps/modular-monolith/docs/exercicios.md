# Exercícios: onde isso vai?

Casos práticos para testar se a arquitetura ficou clara, sozinho ou em grupo. Antes, vale ler a [visão geral](arquitetura/visao-geral.md).

## Casos

Responda antes de abrir a resposta.

**1. A squad Catálogo quer um botão "favoritar" nos cards de produto. Onde ele fica?**
<details><summary>Resposta</summary>

Tudo no módulo `catalog`: o botão em `components/FavoriteButton.tsx`, a mutation em `api/` e, se houver regra, em `model/`. O `ProductCard` usa o botão direto, com import relativo, porque é o mesmo módulo. Não há contrato nem aresta nova. Se "favoritos" ganhar tela própria e outros consumidores (a Conta querendo listar os favoritos no perfil), vira candidato a um módulo `favorites`, com dono e API pública.
</details>

**2. A squad Checkout quer mostrar o avatar do usuário no resumo do carrinho. Qual é o caminho permitido?**
<details><summary>Resposta</summary>

Hoje o `UserAvatar` é privado do `account`, e não existe a aresta `checkout → account`. Há dois caminhos:
- **Aresta nova:** declarar `checkout: ['account']` em `moduleDependencies` (PR com review da Plataforma; não cria ciclo, porque `account` não depende de ninguém) e exportar `UserAvatar` no `index.ts` do `account` (PR com review da Conta e da Plataforma).
- **Inversão pelo shell:** o `checkout` abre um ponto de extensão na API pública dele (por exemplo, um `CheckoutViewerProvider` que recebe o componente ou os dados do avatar), e o shell o preenche com o que vem do `account`. O `checkout` continua sem saber que o `account` existe. Repare que "passar por props" não basta aqui: a `CartPage` é do próprio `checkout` e chega ao shell dentro de `checkoutRoutes`, então ninguém de fora a renderiza diretamente.

Vale discutir: um avatar justifica uma aresta permanente entre duas squads?
</details>

**3. Surgiu a regra "frete grátis acima de R$ 200". Onde fica?**
<details><summary>Resposta</summary>

Regra de negócio pura do carrinho: `modules/checkout/model/shipping.ts`, com teste unitário, ao lado de [`totals.ts`](../src/modules/checkout/model/totals.ts). Se o frete depender de um CEP digitado e de uma API, a chamada vai para `checkout/api/` e o campo para `checkout/components/`. Continua tudo no mesmo módulo.
</details>

**4. Ao remover um item, a squad Checkout quer oferecer "desfazer" reaproveitando o botão de adicionar. Pode importar?**
<details><summary>Resposta</summary>

Pode, sem cerimônia: `RemoveFromCartButton` e `AddToCartButton` estão no mesmo módulo, e o import é relativo (`./AddToCartButton`). A fronteira só existe **entre** módulos. Dentro de um módulo, a organização é da squad.
</details>

**5. Precisamos enviar um header `X-Correlation-Id` em toda requisição. Onde?**
<details><summary>Resposta</summary>

Em [`shared/api/http-client.ts`](../src/shared/api/http-client.ts). É infraestrutura, sem regra de negócio. Se o valor viesse de um módulo (um id de sessão do `account`, por exemplo), ele entraria pela mesma inversão de dependência do token ([ADR 0006](adr/0006-inversao-de-dependencia-no-http.md)): o `shared` define a função, e o shell liga.
</details>

**6. Chegou o domínio de pedidos, com o tipo `OrderStatus`. Onde fica o tipo, e o que mais é preciso?**
<details><summary>Resposta</summary>

Num módulo novo: `modules/orders/model/types.ts`. Nunca numa pasta `shared/types` global: o tipo fica com o dono. O módulo novo precisa de:
- a estrutura padrão ([ADR 0004](adr/0004-estrutura-interna-dos-modulos.md));
- a entrada `orders: []` em `moduleDependencies`;
- a linha no CODEOWNERS;
- `ordersRoutes` somado em [`app/routing/router.tsx`](../src/app/routing/router.tsx);
- as URLs novas em [`shared/routes/paths.ts`](../src/shared/routes/paths.ts).

O lint já reconhece `src/modules/orders` sem mudar a config. Ver [contratos dos módulos](arquitetura/contratos-dos-modulos.md).
</details>

**7. A página de carrinho precisa de um banner promocional que só aparece nela. Onde fica?**
<details><summary>Resposta</summary>

Em `modules/checkout/components/PromoBanner.tsx`, privado, usado pela `CartPage`. Não vai para `shared/ui`, porque só um lugar o usa e ele fala de negócio (promoção). Se o banner virar genérico e for reusado por vários módulos, aí sim a parte visual pode subir para `shared/ui`, e o conteúdo continua com quem usa.
</details>

**8. Para ganhar tempo, alguém importou `@/modules/checkout/model/totals` direto no header. Qual é o problema?**
<details><summary>Resposta</summary>

É um desvio da API pública: o header passa a depender de um arquivo interno, que a squad Checkout pode mover ou renomear sem aviso. O lint bloqueia com "Importe "checkout" pela API pública (index.ts)…". Se o header precisa do total, o caminho é o `checkout` exportar algo com esse propósito (um componente ou hook), por PR no `index.ts`. A demo de violação tem exatamente esse erro.
</details>

**9. O catálogo precisa saber se o usuário é membro, para mostrar um preço especial. Como faz?**
<details><summary>Resposta</summary>

As 4 formas do [guia](guia-monolito-modular.md), na ordem de preferência para este caso:
1. **Regra no backend:** a API de produtos já responde o preço certo para quem é membro (o token vai em toda requisição). O catálogo não precisa saber nada do usuário.
2. **API pública:** `account` exporta um hook de leitura (`useIsMember`), e declara-se `catalog: ['checkout', 'account']`. Não cria ciclo hoje.
3. **Props:** a página recebe `isMember` de quem a compõe.
4. **Inversão pelo shell:** se um dia o `account` precisar do `catalog`, a aresta direta formaria ciclo. Então o `catalog` declara um `CatalogViewerProvider`, e o shell o preenche com dados do `account`.

Em nenhum caso o catálogo lê a store de sessão.
</details>

**10. O item do carrinho precisa de um link para a página do produto. O checkout pode importar a URL do catálogo?**
<details><summary>Resposta</summary>

Não precisa: as URLs são um contrato do app em [`shared/routes/paths.ts`](../src/shared/routes/paths.ts), e o [`CartItemRow`](../src/modules/checkout/components/CartItemRow.tsx) usa `paths.product(id)`. Se o `checkout` importasse algo do `catalog`, surgiria a aresta `checkout → catalog`, que fecharia um ciclo com `catalog → checkout` ([ADR 0005](adr/0005-urls-como-contrato-do-app.md)).
</details>

## Demo de violação

```bash
pnpm demo:violacao     # aplica demo/violacao-de-fronteira.patch
pnpm typecheck         # passa: o TypeScript não enxerga fronteiras entre módulos
pnpm lint:boundaries   # falha com 3 erros
pnpm demo:reverter     # desfaz
```

Os erros esperados:

1. `src/modules/checkout/pages/CartPage.tsx`: *Dependência não permitida: module "checkout" → module "catalog". Veja o grafo em eslint.config.js (ADR 0003)*. A página do carrinho passou a mostrar o `SearchBox`. O import é pela API pública, mas a aresta não existe, e ela fecharia um ciclo com `catalog → checkout`.
2. `src/app/layout/Header.tsx`: *Importe "checkout" pela API pública (index.ts), não por model/totals.ts*. O header usou um arquivo interno do checkout.
3. `src/shared/api/http-client.ts`: *Dependência não permitida: shared "api" → module "account". Veja o grafo em eslint.config.js (ADR 0003)*. A infraestrutura passou a depender de um módulo, desfazendo a inversão de dependência.

A saída real (o ESLint agrupa os erros por arquivo, em ordem alfabética):

```
src/app/layout/Header.tsx
  6:37  error  Importe "checkout" pela API pública (index.ts), não por model/totals.ts  boundaries/dependencies

src/modules/checkout/pages/CartPage.tsx
  2:27  error  Dependência não permitida: module "checkout" → module "catalog". Veja o grafo em eslint.config.js (ADR 0003)  boundaries/dependencies

src/shared/api/http-client.ts
  3:33  error  Dependência não permitida: shared "api" → module "account". Veja o grafo em eslint.config.js (ADR 0003)  boundaries/dependencies

✖ 3 problems (3 errors, 0 warnings)
```

Tentar contornar com `// eslint-disable-next-line` não adianta: comentários de configuração do ESLint não valem em `src/`, `mocks/` e `test/`. E se alguém declarar em `moduleDependencies` uma aresta que feche um ciclo, de qualquer tamanho, o lint nem carrega ([ADR 0003](adr/0003-dependencias-declaradas-entre-modulos.md)).

Num PR com essas mudanças, o CI falha no step "Fronteiras entre módulos".

## Perguntas para levar ao seu time

1. As squads são divididas por domínio de negócio ou por tela/canal? Os módulos `catalog`, `checkout` e `account` refletem isso?
2. Um release conjunto é aceitável, ou alguma squad precisa de deploy independente?
3. Quem faria o papel da Plataforma, dona do shell, do `shared` e do grafo?
4. A duplicação de modelo entre contextos (`Product` × `CartProduct`) incomoda? Onde um shared kernel seria aceitável?
5. As APIs públicas ficaram do tamanho certo? O que deveria ser exportado a mais, ou a menos?
6. O processo de aprovar uma aresta nova é leve o bastante para não travar ninguém?
7. Os exercícios geraram divergência? Quais casos de fronteira precisariam virar ADR logo no início?
8. Falta alguma regra que o lint deveria garantir?
