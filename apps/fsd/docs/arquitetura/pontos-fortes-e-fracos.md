# FSD com 4 squads: pontos fortes e fracos

## Resumo

O FSD organiza bem o código, mas não define quem é dono de cada parte. Com várias squads no mesmo repositório, ele funciona se vier junto com: regras de import checadas no CI, um dono claro para `shared` e para as entidades centrais, e slices agrupados por domínio. Esta demo implementa as três.

## Pontos fortes

- **Vocabulário comum.** Um dev de outra squad sabe onde está a UI, a regra e a requisição de qualquer slice. Isso barateia o onboarding e a troca de pessoas entre squads.
- **Fronteiras checadas por ferramenta.** Com o steiger no CI, a arquitetura não depende de disciplina (rode `pnpm demo:violacao` e veja).
- **Pouco acoplamento entre squads.** Slices da mesma camada não se importam, então a integração só acontece em `widgets` e `pages`, de forma explícita.
- **Menos conflito de merge.** O código fica em slices pequenos com API pública, e o que está dentro de um slice pode ser refatorado sem avisar ninguém.
- **Padrão externo e documentado.** Nas discussões, "a doc do FSD diz X" pesa mais do que a opinião de uma squad.

## Pontos fracos

- **A organização é por camada técnica, não por squad.** Um domínio fica espalhado por `pages`, `widgets`, `features` e `entities`. *Mitigação:* grupos de slices por domínio ([ADR 0002](../adr/0002-grupos-de-slices-por-dominio.md)).
- **`entities` e `shared` viram gargalo.** Todos dependem delas. *Mitigação:* dono formal (Plataforma) e review obrigatório via CODEOWNERS.
- **A classificação é subjetiva.** "Feature ou widget?" gera discussão. *Mitigação:* heurística ([onde vai cada coisa](onde-vai-cada-coisa.md)) e ADRs para os casos de fronteira.
- **Curva de aprendizado e cerimônia.** Para uma tela simples, parece burocracia. *Mitigação:* pages-first, extraindo só quando houver reuso.
- **Não dá autonomia de deploy.** É um build e um release. O FSD não resolve "a squad A não pode esperar a squad B".

## Quando escolher cada modelo

| Situação | Recomendação |
|---|---|
| Deploy conjunto é aceitável e as squads são divididas por domínio de negócio | Um app com FSD, grupos por domínio e CODEOWNERS (este projeto) |
| As squads precisam de ritmos de release diferentes, mas o produto é um só | Monorepo (Nx/Turborepo) com um pacote por domínio, cada um usando FSD internamente |
| Deploy independente é obrigatório | Microfrontends com FSD por dentro. É a opção de maior custo (infra, consistência visual, performance) |

Com o FSD bem aplicado, migrar do primeiro para o segundo modelo é barato: os grupos por domínio já definem onde cada pacote seria recortado.
