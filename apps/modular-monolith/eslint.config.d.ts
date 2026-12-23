// Tipos do eslint.config.js, para o eslint.config.test.ts importar o grafo e a checagem de ciclos.
import type { Linter } from 'eslint'

export declare const moduleDependencies: Record<string, string[]>
export declare function findModuleCycle(graph: Record<string, string[]>): string[] | null
export declare const boundariesConfig: Linter.Config
declare const config: Linter.Config[]
export default config
