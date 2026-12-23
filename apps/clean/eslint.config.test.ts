// @vitest-environment node
import { ESLint, type Linter } from 'eslint'
import { describe, expect, it } from 'vitest'

/**
 * Testes das regras de arquitetura: rodam o ESLint com a config real do repositório
 * sobre um arquivo virtual, no caminho indicado. Os imports apontam para arquivos reais.
 */
async function lint(filePath: string, code: string) {
  const eslint = new ESLint()
  const [result] = await eslint.lintText(code, { filePath })
  return (result?.messages ?? []).filter((message) => message.severity === 2)
}

const rulesOf = (errors: Linter.LintMessage[]) => errors.map((error) => error.ruleId)

describe('regra de dependência entre camadas', () => {
  it('domain importa domain, inclusive de outro domínio (imports entre domínios são livres)', async () => {
    const errors = await lint('src/domain/pricing/Probe.ts', "import type { Cart } from '@/domain/cart/cart'\nexport type Probe = Cart\n")
    expect(errors).toEqual([])
  })

  it('domain não importa application', async () => {
    const errors = await lint(
      'src/domain/pricing/Probe.ts',
      "import type { Clock } from '@/application/shared/clock'\nexport type Probe = Clock\n",
    )
    expect(rulesOf(errors)).toEqual(['boundaries/dependencies'])
  })

  it('application importa domain', async () => {
    const errors = await lint(
      'src/application/cart/Probe.ts',
      "import { isValidQuantity } from '@/domain/cart/cart'\nexport const probe = isValidQuantity\n",
    )
    expect(errors).toEqual([])
  })

  it('application não importa presentation', async () => {
    const errors = await lint(
      'src/application/catalog/Probe.ts',
      "import { paths } from '@/presentation/app/paths'\nexport const probe = paths\n",
    )
    expect(rulesOf(errors)).toEqual(['boundaries/dependencies'])
  })

  it('presentation importa application, domain e pacotes', async () => {
    const errors = await lint(
      'src/presentation/cart/Probe.tsx',
      "import { useQuery } from '@tanstack/react-query'\nimport type { UseCases } from '@/application/use-cases'\nimport type { Cart } from '@/domain/cart/cart'\nexport type Probe = [UseCases, Cart, typeof useQuery]\n",
    )
    expect(errors).toEqual([])
  })

  it('presentation não importa infrastructure, e a mensagem aponta o caminho certo', async () => {
    const errors = await lint(
      'src/presentation/cart/Probe.tsx',
      "import { HttpCartRepository } from '@/infrastructure/cart/http-cart-repository'\nexport const Probe = HttpCartRepository\n",
    )
    expect(rulesOf(errors)).toEqual(['boundaries/dependencies'])
    expect(errors[0]?.message).toContain('useUseCases()')
  })

  it('infrastructure importa application, domain e pacotes', async () => {
    const errors = await lint(
      'src/infrastructure/account/Probe.ts',
      "import { createStore } from 'zustand/vanilla'\nimport type { SessionStorage } from '@/application/account/ports'\nexport type Probe = [SessionStorage, typeof createStore]\n",
    )
    expect(errors).toEqual([])
  })

  it('main importa todas as camadas', async () => {
    const errors = await lint(
      'src/main/Probe.tsx',
      "import { env } from '@/infrastructure/config/env'\nimport { App } from '@/presentation/app/App'\nimport { compose } from './compose'\nexport const probe = [compose, App, env]\n",
    )
    expect(errors).toEqual([])
  })
})

describe('pureza do centro', () => {
  it('domain não importa pacote externo, nem só o tipo', async () => {
    const errors = await lint('src/domain/cart/Probe.ts', "import type { ReactNode } from 'react'\nexport type Probe = ReactNode\n")
    expect(rulesOf(errors)).toEqual(['boundaries/dependencies'])
    expect(errors[0]?.message).toContain('react')
  })

  it('application não importa pacote externo', async () => {
    const errors = await lint('src/application/account/Probe.ts', "import { z } from 'zod'\nexport const probe = z\n")
    expect(rulesOf(errors)).toEqual(['boundaries/dependencies'])
  })

  it('domain não lê o relógio; o tipo Date e o Date.UTC podem', async () => {
    const errors = await lint(
      'src/domain/pricing/Probe.ts',
      'export const a = new Date()\nexport const b = Date.now()\nexport const c = (d: Date) => d.getTime() + Date.UTC(2026, 0, 1)\n',
    )
    expect(rulesOf(errors)).toEqual(['no-restricted-syntax', 'no-restricted-syntax'])
    expect(errors[0]?.message).toContain('Clock')
  })

  it('application não usa fetch nem localStorage', async () => {
    const errors = await lint(
      'src/application/cart/Probe.ts',
      "export const a = () => fetch('/x')\nexport const b = () => localStorage.getItem('x')\n",
    )
    expect(rulesOf(errors)).toEqual(['no-restricted-globals', 'no-restricted-globals'])
  })

  it('um parâmetro chamado sessionStorage não é a global do navegador', async () => {
    const errors = await lint(
      'src/application/account/Probe.ts',
      'export const probe = ({ sessionStorage }: { sessionStorage: { clear(): void } }) => sessionStorage.clear()\n',
    )
    expect(errors).toEqual([])
  })
})

describe('arquivos de teste', () => {
  it('um teste do domínio pode usar o vitest e os fakes de test/', async () => {
    const errors = await lint(
      'src/domain/pricing/probe.test.ts',
      "import { expect, it } from 'vitest'\nimport { TEST_NOW } from '@test/fakes/fixed-clock'\nit('x', () => expect(TEST_NOW).toBeGreaterThan(0))\n",
    )
    expect(errors).toEqual([])
  })
})

describe('comentários não desligam a fronteira', () => {
  it('eslint-disable-next-line não vale nos arquivos de src/', async () => {
    const errors = await lint(
      'src/presentation/cart/Probe.tsx',
      "// eslint-disable-next-line boundaries/dependencies\nimport { HttpCartRepository } from '@/infrastructure/cart/http-cart-repository'\nexport const Probe = HttpCartRepository\n",
    )
    expect(errors).not.toEqual([])
  })
})
