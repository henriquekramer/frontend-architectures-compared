import { defineConfig } from 'eslint/config'
import { boundariesConfig, pureCoreConfig } from './eslint.config.js'

/** Só as regras de arquitetura, para `pnpm lint:boundaries` (demonstração e step próprio no CI). */
export default defineConfig([boundariesConfig, pureCoreConfig])
