# Contratos dos módulos

O `index.ts` de cada módulo é o contrato dele com o resto do app. Tudo o que não está lá é privado e pode mudar sem aviso.

## catalog

[`src/modules/catalog/index.ts`](../../src/modules/catalog/index.ts)

| Export | O que é | Quem consome | Onde é usado |
|---|---|---|---|
| `catalogRoutes` | rotas `/` e `/produto/:id` | shell | [`app/routing/router.tsx`](../../src/app/routing/router.tsx) |
| `SearchBox` | formulário de busca: envia para o catálogo com `?q=`, preservando os outros params | shell | [`app/layout/Header.tsx`](../../src/app/layout/Header.tsx) |

## checkout

[`src/modules/checkout/index.ts`](../../src/modules/checkout/index.ts)

| Export | O que é | Quem consome | Onde é usado |
|---|---|---|---|
| `checkoutRoutes` | rota `/carrinho` | shell | [`app/routing/router.tsx`](../../src/app/routing/router.tsx) |
| `AddToCartButton({ productId })` | botão "Adicionar ao carrinho" com a mutation, o status e o erro | catalog | [`ProductCard.tsx`](../../src/modules/catalog/components/ProductCard.tsx), [`ProductInfo.tsx`](../../src/modules/catalog/components/ProductInfo.tsx) |
| `CartBadge` | mini-carrinho com a contagem de itens | shell | [`app/layout/Header.tsx`](../../src/app/layout/Header.tsx) |

## account

[`src/modules/account/index.ts`](../../src/modules/account/index.ts)

| Export | O que é | Quem consome | Onde é usado |
|---|---|---|---|
| `accountRoutes` | rotas `/login` e `/conta` (protegida) | shell | [`app/routing/router.tsx`](../../src/app/routing/router.tsx) |
| `RequireAuth` | guard de rota: sem sessão, redireciona para `/login` guardando a origem | o próprio account; disponível para outros módulos | [`account/routes.tsx`](../../src/modules/account/routes.tsx) |
| `UserMenu` | link "Entrar", ou avatar e "Sair" | shell | [`app/layout/Header.tsx`](../../src/app/layout/Header.tsx) |
| `getSessionToken()` | o token atual, para código fora do React | shell | [`app/setup/configure-api.ts`](../../src/app/setup/configure-api.ts) |
| `endSession(queryClient)` | encerra a sessão: limpa a store e remove o `/me` do cache | shell | [`app/setup/configure-api.ts`](../../src/app/setup/configure-api.ts) |

## O que nunca sai de um módulo

- **Stores:** quem tem a store na mão pode escrever nela, e aí o dono perde o controle das próprias regras. De fora, só comandos com nome de negócio.
- **Query keys:** com a key, outro módulo poderia ler ou invalidar o cache, e uma mudança interna de formato quebraria quem nem deveria saber que o cache existe.
- **DTOs e mappers:** são o detalhe de como o módulo fala com o backend. Se vazam, cada mudança na API vira mudança em vários módulos.
- **Tipos de domínio:** cada contexto tem o seu modelo ([ADR 0002](../adr/0002-cada-contexto-com-seu-modelo.md)). Exportar `Product` convida outros módulos a depender dele.

## Como mudar um contrato

1. Abra um PR alterando o `index.ts`. O CODEOWNERS pede o review do dono do módulo **e** da Plataforma.
2. Se a mudança remove ou altera um export, atualize os consumidores no mesmo PR.
3. Atualize a tabela deste documento.

## Como adicionar uma dependência entre módulos

1. Confirme que não existe um caminho de volta em `moduleDependencies` (no [`eslint.config.js`](../../eslint.config.js)): nem a aresta inversa, nem um caminho mais longo (se `B → C → A` existe, `A → B` fecharia um ciclo). Se existir, componha no shell ou use inversão de dependência. O lint recusa a config com ciclo, então o erro aparece na hora.
2. Adicione a aresta em `moduleDependencies`. O review é da Plataforma.
3. Exporte o necessário no `index.ts` do módulo fornecedor. O review é do dono.
4. Atualize o diagrama da [visão geral](visao-geral.md) e a seção "Arestas aprovadas" do [ADR 0003](../adr/0003-dependencias-declaradas-entre-modulos.md).

## Como criar um módulo novo

1. Crie `src/modules/<nome>/` com a estrutura padrão ([ADR 0004](../adr/0004-estrutura-interna-dos-modulos.md)): `index.ts`, `routes.tsx`, `pages/`, `components/`, `api/` e `model/`.
2. Adicione `<nome>: []` em `moduleDependencies`, mesmo sem dependências, para o grafo ficar completo.
3. Adicione a linha do módulo (e a do `index.ts`, com dono duplo) no [CODEOWNERS](../../.github/CODEOWNERS).
4. Some as rotas do módulo em [`app/routing/router.tsx`](../../src/app/routing/router.tsx), e as URLs novas em [`shared/routes/paths.ts`](../../src/shared/routes/paths.ts).

O lint já reconhece qualquer pasta em `src/modules/*` como módulo, sem mudar a config dos elementos.
