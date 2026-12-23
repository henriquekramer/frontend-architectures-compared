# ADR 0001: adotar o monolito modular por domínio no frontend

- **Status:** aceito
- **Data:** 2026-09-28

## Contexto

No cenário deste projeto, quatro squads (Catálogo, Checkout, Conta e Plataforma) trabalham no mesmo frontend. Sem fronteiras explícitas, o código de um domínio passa a depender de detalhes internos de outro, e uma mudança numa squad quebra outra. Deploy independente por squad não é um requisito.

## Decisão

Organizar o frontend como um monolito modular por domínio: um app, um build e um deploy, dividido em módulos de negócio (`src/modules/*`) com API pública (`index.ts`), dependências entre módulos declaradas e checadas pelo `eslint-plugin-boundaries`, um shell (`src/app`) que compõe os módulos e uma camada de infraestrutura sem negócio (`src/shared`).

## Consequências

- Cada squad é dona de um módulo, com autonomia sobre o que é interno.
- As dependências entre squads ficam visíveis num único arquivo (`eslint.config.js`).
- As convenções são próprias (ADRs 0002 a 0005), porque o estilo não tem uma especificação oficial.
- O release continua conjunto. Se isso mudar, cada módulo é candidato a virar pacote de monorepo.
