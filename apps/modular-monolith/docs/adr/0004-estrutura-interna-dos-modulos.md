# ADR 0004: estrutura interna padrão dos módulos

- **Status:** aceito
- **Data:** 2026-09-28

## Contexto

O monolito modular só exige que o módulo tenha uma API pública e que os internos sejam privados. Ele não define como organizar o que está dentro. Sem convenção, cada squad organizaria do seu jeito, e trocar de squad teria custo.

## Decisão

Todo módulo tem a mesma estrutura:

| Caminho | Conteúdo |
|---|---|
| `index.ts` | a API pública (o contrato) |
| `routes.tsx` | as rotas que o módulo entrega ao shell |
| `pages/` | um componente por rota |
| `components/` | o resto da UI do módulo |
| `api/` | o que fala com o backend: DTOs, mappers, queries e mutations |
| `model/` | o que é do domínio e não depende do backend: tipos, regras puras, stores, schemas e hooks de lógica |

O conceito de cada parte, com exemplos e casos de fronteira, está em [anatomia de um módulo](../arquitetura/anatomia-de-um-modulo.md).

Uma pasta sem conteúdo pode faltar. Pastas com outros nomes exigem um ADR. Dentro do módulo, os imports são relativos e livres.

## Consequências

- Qualquer pessoa sabe onde procurar em qualquer módulo.
- Pastas como `components/` crescem com o módulo. Quando isso acontecer, o próprio módulo decide subdividir, com um ADR, sem afetar ninguém de fora.
