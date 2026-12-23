import js from '@eslint/js'
import boundaries from 'eslint-plugin-boundaries'
import { defineConfig, globalIgnores } from 'eslint/config'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
import tseslint from 'typescript-eslint'

const LAYERS = ['domain', 'application', 'infrastructure', 'presentation', 'main']
const EVERYTHING = [...LAYERS, 'mocks', 'test-support']
const PACKAGES = { module: { origin: ['external', 'core'] } }

/**
 * Regra de dependência do Clean (ADR 0001), checada pelo eslint-plugin-boundaries.
 * Cada camada é um elemento. Imports dentro da mesma camada, inclusive entre domínios, não são checados (ADR 0004).
 * As políticas são avaliadas em ordem e a última que casa vence.
 * checkAllOrigins: sem ele, o plugin ignora pacotes externos, e o domínio poderia importar React sem erro.
 */
export const boundariesConfig = {
  files: ['src/**/*.{ts,tsx}', 'mocks/**/*.ts', 'test/**/*.{ts,tsx}'],
  // Comentários `eslint-disable` não valem nestes arquivos: exceções entram nesta config, com review da Plataforma.
  linterOptions: { noInlineConfig: true },
  languageOptions: { parser: tseslint.parser },
  plugins: { boundaries },
  settings: {
    'import/resolver': { typescript: { alwaysTryTypes: true, project: './tsconfig.json' } },
    'boundaries/elements': [
      { type: 'domain', pattern: 'src/domain' },
      { type: 'application', pattern: 'src/application' },
      { type: 'infrastructure', pattern: 'src/infrastructure' },
      { type: 'presentation', pattern: 'src/presentation' },
      { type: 'main', pattern: 'src/main' },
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
        checkAllOrigins: true,
        message:
          'A camada {{from.element.type}} não pode importar {{to.element.type}}. Veja a regra de dependência em docs/arquitetura/visao-geral.md (ADR 0001).',
        policies: [
          // O centro aponta para dentro.
          { from: { element: { type: 'application' } }, allow: { to: { element: { type: 'domain' } } } },
          // As bordas usam o centro.
          {
            from: { element: { type: ['infrastructure', 'presentation'] } },
            allow: { to: { element: { type: ['application', 'domain'] } } },
          },
          // A composition root conhece tudo, e só ela sobe os mocks (import dinâmico no main.tsx).
          { from: { element: { type: 'main' } }, allow: { to: { element: { type: [...LAYERS, 'mocks'] } } } },
          // Pacotes npm e módulos do Node: só nas bordas.
          {
            from: { element: { type: ['infrastructure', 'presentation', 'main', 'mocks', 'test-support'] } },
            allow: { to: PACKAGES },
          },
          {
            from: { element: { type: ['domain', 'application'] } },
            disallow: { to: PACKAGES },
            message:
              'O centro (domain e application) não importa pacotes: "{{to.module.source}}" é detalhe de borda. Crie um port na application e um adapter na infrastructure (ADR 0001).',
          },
          {
            from: { element: { type: 'presentation' } },
            disallow: { to: { element: { type: 'infrastructure' } } },
            message:
              'A presentation não pode importar a infrastructure: peça o caso de uso por useUseCases(). Quem liga os adapters é src/main (ADR 0003).',
          },
          // Testes podem montar qualquer coisa, com os fakes de test/ e o backend falso.
          { from: { file: { categories: 'test' } }, allow: { to: PACKAGES } },
          { from: { file: { categories: 'test' } }, allow: { to: { element: { type: EVERYTHING } } } },
          { from: { element: { type: 'test-support' } }, allow: { to: { element: { type: EVERYTHING } } } },
        ],
      },
    ],
  },
}

const ENVIRONMENT_GLOBALS = ['fetch', 'localStorage', 'sessionStorage', 'window', 'document', 'navigator']
const CLOCK_MESSAGE =
  'O centro não lê o relógio: receba o "agora" pelo port Clock (application/shared/clock.ts). Ver ADR 0001.'

/** Pureza do centro: sem globais de ambiente e sem relógio escondido. */
export const pureCoreConfig = {
  files: ['src/domain/**/*.ts', 'src/application/**/*.ts'],
  rules: {
    'no-restricted-globals': [
      'error',
      ...ENVIRONMENT_GLOBALS.map((name) => ({
        name,
        message: `O centro não usa ${name}: isso é infraestrutura. Crie um port na application e um adapter na infrastructure (ADR 0001).`,
      })),
    ],
    'no-restricted-syntax': [
      'error',
      { selector: "NewExpression[callee.name='Date']", message: CLOCK_MESSAGE },
      { selector: "CallExpression[callee.object.name='Date'][callee.property.name='now']", message: CLOCK_MESSAGE },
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
  pureCoreConfig,
])
