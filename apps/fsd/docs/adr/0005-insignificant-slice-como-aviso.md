# ADR 0005: `insignificant-slice` como aviso

- **Status:** aceito (só para esta demo)
- **Data:** 2026-09-28

## Contexto

A regra `fsd/insignificant-slice` do steiger aponta slices usados em um só lugar e sugere juntá-los ao consumidor. É a forma de o FSD incentivar o pages-first. Nesta demo, vários slices foram extraídos de propósito para ilustrar todas as camadas.

## Decisão

Configurar a regra como `warn` em `steiger.config.ts`.

## Consequências

- `pnpm lint:fsd` mostra avisos na `main`, sem falhar.
- **Num projeto real, a recomendação é manter a regra como erro** e extrair slices só quando houver reuso. Os avisos desta demo mostram exatamente quais extrações foram prematuras.
