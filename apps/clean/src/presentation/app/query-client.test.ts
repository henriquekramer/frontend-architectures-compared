import { CouponNotFoundError } from '@/application/pricing/errors'
import { RequestFailedError, ServiceUnavailableError, UnauthorizedError } from '@/application/shared/errors'
import { describe, expect, it } from 'vitest'
import { shouldRetry } from './query-client'

describe('shouldRetry', () => {
  it('repete ServiceUnavailableError (rede ou 5xx) até 2 vezes', () => {
    expect(shouldRetry(0, new ServiceUnavailableError('x'))).toBe(true)
    expect(shouldRetry(1, new ServiceUnavailableError('x'))).toBe(true)
    expect(shouldRetry(2, new ServiceUnavailableError('x'))).toBe(false)
  })

  it('não repete erros cujo resultado não muda repetindo', () => {
    const errors = [
      new RequestFailedError('x'),
      new UnauthorizedError('x'),
      new CouponNotFoundError('X'),
      new Error('x'),
    ]
    for (const error of errors) expect(shouldRetry(0, error)).toBe(false)
  })
})
