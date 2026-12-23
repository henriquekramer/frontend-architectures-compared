import { createContext, use, type ReactNode } from 'react'
import type { UseCases } from '@/application/use-cases'

const UseCasesContext = createContext<UseCases | null>(null)

/**
 * Injeção de dependência da presentation: quem monta os casos de uso é a composition root (src/main).
 * A presentation só conhece o tipo UseCases, declarado na application.
 */
export function UseCasesProvider({ useCases, children }: { useCases: UseCases; children: ReactNode }) {
  return <UseCasesContext value={useCases}>{children}</UseCasesContext>
}

export function useUseCases(): UseCases {
  const useCases = use(UseCasesContext)
  if (!useCases) throw new Error('useUseCases precisa de um <UseCasesProvider> acima na árvore')
  return useCases
}
