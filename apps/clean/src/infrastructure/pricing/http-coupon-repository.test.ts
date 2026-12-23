import { describe, expect, it } from 'vitest'
import { createHttpClient } from '../http/http-client'
import { HttpCouponRepository } from './http-coupon-repository'

const repository = new HttpCouponRepository(
  createHttpClient({ baseUrl: '/api', getToken: () => null, onUnauthorized: () => {} }),
)

describe('HttpCouponRepository', () => {
  it('busca o cupom no backend e devolve o modelo de domínio', async () => {
    await expect(repository.findByCode('BEMVINDO10')).resolves.toEqual({
      code: 'BEMVINDO10',
      kind: 'percentage',
      percent: 10,
      minimumInCents: 10000,
    })
  })

  it('404 vira null, e não erro', async () => {
    await expect(repository.findByCode('NAOEXISTE')).resolves.toBeNull()
  })
})
