import { createInMemoryUseCases } from '@test/fakes/create-in-memory-use-cases'
import { renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { UseCasesProvider, useUseCases } from './use-cases-context'

describe('useUseCases', () => {
  it('entrega os casos de uso montados por quem está fora da presentation', () => {
    const { useCases } = createInMemoryUseCases()
    const { result } = renderHook(() => useUseCases(), {
      wrapper: ({ children }) => <UseCasesProvider useCases={useCases}>{children}</UseCasesProvider>,
    })
    expect(result.current).toBe(useCases)
  })

  it('sem provider, falha com uma mensagem que diz o que falta', () => {
    // O React registra o erro no console antes de repassá-lo; silenciado só neste teste.
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useUseCases())).toThrow('useUseCases precisa de um <UseCasesProvider>')
    consoleError.mockRestore()
  })
})
