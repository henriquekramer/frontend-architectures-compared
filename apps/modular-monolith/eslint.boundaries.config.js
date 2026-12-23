import { defineConfig } from 'eslint/config'
import { boundariesConfig } from './eslint.config.js'

/** Só as regras de fronteira, para `pnpm lint:boundaries` (demonstração e step próprio no CI). */
export default defineConfig([boundariesConfig])
