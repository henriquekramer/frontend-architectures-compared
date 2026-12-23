import { describe, expect, it } from 'vitest'
import { ApiError } from './api-error'
import { shouldRetry } from './query-client'

describe('shouldRetry', () => {
  it('não repete erros 4xx (o resultado não muda repetindo)', () => {
    expect(shouldRetry(0, new ApiError(404, 'x'))).toBe(false)
    expect(shouldRetry(0, new ApiError(401, 'x'))).toBe(false)
  })

  it('repete erros 5xx e de rede até 2 vezes', () => {
    expect(shouldRetry(0, new ApiError(500, 'x'))).toBe(true)
    expect(shouldRetry(1, new ApiError(0, 'x'))).toBe(true)
    expect(shouldRetry(2, new ApiError(500, 'x'))).toBe(false)
  })

  it('repete erros desconhecidos até 2 vezes', () => {
    expect(shouldRetry(0, new Error('x'))).toBe(true)
  })
})
