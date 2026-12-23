# ADR 0003: composition root com contexto React, dividida por squad

- **Status:** aceito
- **Data:** 2026-09-30

## Contexto

Os casos de uso precisam dos adapters, e a presentation precisa dos casos de uso, mas não pode importar a infraestrutura. Alguém tem que montar tudo e entregar à tela.

## Decisão

- [`src/main/compose.ts`](../../src/main/compose.ts) é a composition root: cria a infraestrutura comum (cliente HTTP, sessão, relógio) e entrega cada grupo ao compose da squad dona ([`compose-catalog.ts`](../../src/main/compose-catalog.ts), [`compose-checkout.ts`](../../src/main/compose-checkout.ts), [`compose-account.ts`](../../src/main/compose-account.ts)).
- O resultado tem o tipo [`UseCases`](../../src/application/use-cases.ts), declarado na aplicação: a presentation conhece o contrato, mas não quem o monta.
- A presentation recebe os casos de uso por contexto React ([`use-cases-context.tsx`](../../src/presentation/app/use-cases-context.tsx)) e os lê com `useUseCases()`.
- `compose()` aceita substituições (`clock`, `sessionStorage`, `baseUrl`), que é como os testes fixam a data e isolam a sessão.

Alternativas descartadas:

- **Um container singleton importado pela presentation:** a tela dependeria do `main`, que depende da infraestrutura. O lint precisaria de uma exceção, e os testes precisariam de `vi.mock`.
- **Uma biblioteca de injeção de dependência** (InversifyJS, tsyringe): decorators, `reflect-metadata` e classes para tudo, sem ganho neste tamanho.

## Consequências

- Trocar um adapter é mudar uma linha na composition root. Os testes montam o app sobre fakes ([`create-in-memory-use-cases.ts`](../../test/fakes/create-in-memory-use-cases.ts)) ou sobre o `compose()` real com o MSW.
- `compose.ts` e `application/use-cases.ts` são tocados sempre que um grupo novo aparece. A divisão por squad reduz o gargalo, mas não o elimina.
