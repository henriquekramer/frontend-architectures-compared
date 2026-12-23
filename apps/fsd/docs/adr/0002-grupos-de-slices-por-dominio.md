# ADR 0002: agrupar slices por domínio de squad

- **Status:** aceito
- **Data:** 2026-09-28

## Contexto

O FSD organiza por camada, e o domínio de uma squad fica espalhado por `pages`, `widgets` e `features`. Sem agrupamento, o CODEOWNERS vira uma lista longa e ninguém sabe de relance o que é de quem.

## Decisão

Em `pages`, `widgets` e `features`, os slices ficam em pastas de grupo por domínio: `catalog/`, `checkout/`, `account/`. A pasta de grupo não tem código nem `index.ts`. As entidades ficam sem grupo, cada uma com o seu dono. Slices transversais (`widgets/header`, `features/toggle-theme`, `pages/not-found`) também ficam sem grupo, sob a Plataforma.

## Consequências

- O CODEOWNERS vira um glob por domínio.
- O caminho dos imports fica mais longo (`@/features/checkout/add-to-cart`).
- O steiger reconhece os grupos: as regras de cross-import valem entre slices do mesmo grupo, e `excessive-slicing` limita grupos grandes demais.
- A regra `fsd/repetitive-naming` proíbe que todos os slices de um grupo com mais de 2 slices repitam a mesma palavra: o nome do grupo já dá o contexto. Por isso os slices de checkout se chamam `add-to-cart`, `change-quantity` e `remove-item`, e não `change-cart-quantity` e `remove-from-cart`.
