import js from '@eslint/js'
import boundaries from 'eslint-plugin-boundaries'
import { defineConfig, globalIgnores } from 'eslint/config'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
import tseslint from 'typescript-eslint'

/**
 * Grafo de dependências entre módulos: as ÚNICAS arestas permitidas.
 * Adicionar uma aresta é uma decisão de arquitetura (docs/adr/0003-dependencias-declaradas-entre-modulos.md)
 * e passa pelo review da Plataforma (CODEOWNERS). O grafo tem que ser acíclico: se uma aresta nova
 * fechar um caminho de volta (de qualquer tamanho), carregar esta config falha e o lint não roda.
 */
export const moduleDependencies = {
  catalog: ['checkout'],
  checkout: [],
  account: [],
}

/** Devolve o primeiro ciclo do grafo (ex.: ['a', 'b', 'c', 'a']) ou null se não houver. */
export function findModuleCycle(graph) {
  const done = new Set()
  const path = []
  const visit = (name) => {
    if (path.includes(name)) return [...path.slice(path.indexOf(name)), name]
    if (done.has(name)) return null
    path.push(name)
    for (const next of graph[name] ?? []) {
      const cycle = visit(next)
      if (cycle) return cycle
    }
    path.pop()
    done.add(name)
    return null
  }
  for (const name of Object.keys(graph)) {
    const cycle = visit(name)
    if (cycle) return cycle
  }
  return null
}

const cycle = findModuleCycle(moduleDependencies)
if (cycle) {
  throw new Error(`moduleDependencies tem um ciclo: ${cycle.join(' → ')}. O grafo entre módulos tem que ser acíclico (ADR 0003).`)
}

const moduleEdgePolicies = Object.entries(moduleDependencies)
  .filter(([, allowed]) => allowed.length > 0)
  .map(([name, allowed]) => ({
    from: { element: { type: 'module', captured: { name } } },
    allow: { to: { element: { type: 'module', captured: { name: allowed } } } },
  }))

/**
 * Fronteiras entre app, módulos e shared (eslint-plugin-boundaries).
 * Também é usado sozinho por `pnpm lint:boundaries` (eslint.boundaries.config.js).
 * As políticas são avaliadas em ordem e a última que casa vence.
 * Imports dentro do mesmo elemento (mesmo módulo, mesma pasta de shared) não são checados.
 */
export const boundariesConfig = {
  files: ['src/**/*.{ts,tsx}', 'mocks/**/*.ts', 'test/**/*.{ts,tsx}'],
  // Comentários `eslint-disable` não valem nestes arquivos: sem isso, qualquer squad sairia do grafo
  // com uma linha de comentário, sem passar pela Plataforma. Exceções a regras entram nesta config.
  linterOptions: { noInlineConfig: true },
  languageOptions: { parser: tseslint.parser },
  plugins: { boundaries },
  settings: {
    'import/resolver': { typescript: { alwaysTryTypes: true, project: './tsconfig.json' } },
    'boundaries/elements': [
      { type: 'app', pattern: 'src/app' },
      { type: 'module', pattern: 'src/modules/*', capture: ['name'] },
      { type: 'shared', pattern: 'src/shared/*', capture: ['name'] },
      { type: 'mocks', pattern: 'mocks' },
      { type: 'test-support', pattern: 'test' },
    ],
    'boundaries/files': [{ category: 'test', pattern: '**/*.test.{ts,tsx}' }],
  },
  rules: {
    'boundaries/no-unknown-files': 'error',
    'boundaries/no-unknown-dependencies': 'error',
    'boundaries/dependencies': [
      'error',
      {
        default: 'disallow',
        message:
          'Dependência não permitida: {{from.element.type}} "{{from.element.captured.name}}" → {{to.element.type}} "{{to.element.captured.name}}". Veja o grafo em eslint.config.js (ADR 0003).',
        policies: [
          // O shell compõe tudo: módulos, shared e (só no bootstrap) os mocks.
          { from: { element: { type: 'app' } }, allow: { to: { element: { type: ['module', 'shared', 'mocks'] } } } },
          // Módulos usam a infraestrutura.
          { from: { element: { type: 'module' } }, allow: { to: { element: { type: 'shared' } } } },
          // Arestas entre módulos: só as declaradas em moduleDependencies.
          ...moduleEdgePolicies,
          // Pastas de shared podem usar umas às outras (ex.: ui usa lib).
          { from: { element: { type: 'shared' } }, allow: { to: { element: { type: 'shared' } } } },
          // Arquivos de teste podem usar o backend falso e os helpers de teste.
          {
            from: { file: { categories: 'test' } },
            allow: { to: { element: { type: ['mocks', 'test-support'] } } },
          },
          // Os helpers de teste podem montar o app como ele é (pela API pública de cada parte).
          {
            from: { element: { type: 'test-support' } },
            allow: { to: { element: { type: ['app', 'module', 'shared'] } } },
          },
          // Entrada: de fora, um módulo ou uma pasta de shared só se importa pelo index.ts.
          {
            disallow: { to: { element: { type: ['module', 'shared'], fileInternalPath: '!index.ts' } } },
            message:
              'Importe "{{to.element.captured.name}}" pela API pública (index.ts), não por {{to.element.fileInternalPath}}.',
          },
        ],
      },
    ],
  },
}

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'playwright-report', 'test-results', 'public/mockServiceWorker.js']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.recommended, reactHooks.configs.flat.recommended],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
  },
  boundariesConfig,
])
