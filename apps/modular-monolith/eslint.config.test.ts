// @vitest-environment node
import { ESLint } from 'eslint'
import { describe, expect, it } from 'vitest'
import { findModuleCycle } from './eslint.config.js'

/**
 * Testes das regras de fronteira: rodam o ESLint com a config real do repositório
 * sobre um arquivo virtual, no caminho indicado.
 */
async function lint(filePath: string, code: string) {
  const eslint = new ESLint()
  const [result] = await eslint.lintText(code, { filePath })
  return (result?.messages ?? []).filter((message) => message.severity === 2)
}

describe('fronteiras entre módulos', () => {
  it('permite a aresta declarada (catalog → checkout) pela API pública', async () => {
    const errors = await lint(
      'src/modules/catalog/components/Probe.tsx',
      "import { AddToCartButton } from '@/modules/checkout'\nexport const Probe = AddToCartButton\n",
    )
    expect(errors).toEqual([])
  })

  it('bloqueia a aresta não declarada (checkout → catalog)', async () => {
    const errors = await lint(
      'src/modules/checkout/components/Probe.tsx',
      "import { SearchBox } from '@/modules/catalog'\nexport const Probe = SearchBox\n",
    )
    expect(errors.map((error) => error.ruleId)).toEqual(['boundaries/dependencies'])
  })

  it('bloqueia desligar uma regra de fronteira com comentário na linha', async () => {
    const errors = await lint(
      'src/modules/checkout/components/Probe.tsx',
      "// eslint-disable-next-line boundaries/dependencies\nimport { SearchBox } from '@/modules/catalog'\nexport const Probe = SearchBox\n",
    )
    expect(errors).not.toEqual([])
  })

  it('bloqueia desligar todas as regras com comentário de bloco', async () => {
    const errors = await lint(
      'src/modules/checkout/components/Probe.tsx',
      "/* eslint-disable */\nimport { SearchBox } from '@/modules/catalog'\nexport const Probe = SearchBox\n",
    )
    expect(errors).not.toEqual([])
  })
})

describe('grafo de dependências entre módulos', () => {
  it('o grafo declarado não tem ciclo', async () => {
    const { moduleDependencies } = await import('./eslint.config.js')
    expect(findModuleCycle(moduleDependencies)).toBeNull()
  })

  it('encontra ciclos com 3 ou mais módulos, não só a aresta inversa', () => {
    expect(findModuleCycle({ a: ['b'], b: ['c'], c: ['a'] })).toEqual(['a', 'b', 'c', 'a'])
  })

  it('encontra a aresta inversa (ciclo de 2 módulos)', () => {
    expect(findModuleCycle({ catalog: ['checkout'], checkout: ['catalog'] })).toEqual(['catalog', 'checkout', 'catalog'])
  })
})
