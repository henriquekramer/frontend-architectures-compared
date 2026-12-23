# Testes E2E

`account`, `cart`, `catalog` e `platform.spec.ts` são cópias **sem alteração** da suíte do monolito modular
(`modular-monolith/e2e`). Eles são o critério objetivo de que o escopo comum funciona igual nas versões.
Não edite esses arquivos aqui: se um deles falhar, quem se ajusta é a UI desta versão.

Para conferir que continuam iguais:

    diff -r ../modular-monolith/e2e e2e

A única diferença esperada é este README e a `promotions.spec.ts`, que cobre o escopo a mais desta versão
(promoções, cupom e dica de frete).

Os seletores usam só o que a pessoa vê (papéis, rótulos, textos e URLs). Com `E2E_BASE_URL`, a suíte roda
contra qualquer ambiente já no ar, inclusive as outras versões.
