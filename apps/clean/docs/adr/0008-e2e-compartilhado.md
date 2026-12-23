# ADR 0008: suíte E2E compartilhada com o monolito

- **Status:** aceito
- **Data:** 2026-09-30

## Contexto

A comparação entre as versões só é justa se o escopo comum funcionar igual nas três. Faltava um critério objetivo para isso.

## Decisão

- As specs `account`, `cart`, `catalog` e `platform` e o `playwright.config.ts` são copiados do monolito modular **sem alteração**, nem de cabeçalho. A origem fica registrada em [`e2e/README.md`](../../e2e/README.md), e `diff -r` contra a pasta do monolito confere que continuam iguais.
- Se uma spec copiada falhar, quem se ajusta é a UI desta versão, nunca o teste. Os textos visíveis são contrato.
- [`e2e/promotions.spec.ts`](../../e2e/promotions.spec.ts) cobre o escopo a mais desta versão: o exemplo de referência com leve 3, pague 2 e `BEMVINDO10`, o cupom vencido, a revalidação abaixo do mínimo, o selo nos livros e a dica de frete no detalhe do produto.
- A suíte roda só no Chromium, contra `vite build --mode e2e` + `vite preview`, num job próprio do CI. `E2E_BASE_URL` aponta a suíte para qualquer ambiente já no ar.

## Consequências

- A suíte pegou um bug que os testes de integração não pegavam: o `RouterProvider` importado de `react-router` ignora o `flushSync` da navegação, e o logout em `/conta` ia para `/login`. A correção foi importar de `react-router/dom`.
- Mudar um texto visível do escopo comum quebra a suíte nas duas versões. É intencional.
- A mesma suíte pode rodar contra a versão em FSD, pelo `E2E_BASE_URL`.
