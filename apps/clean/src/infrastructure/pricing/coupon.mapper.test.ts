import { describe, expect, it } from 'vitest'
import { toCoupon } from './coupon.mapper'

describe('coupon mapper', () => {
  it('converte cupom percentual com mínimo e categoria', () => {
    expect(toCoupon({ code: 'CASA15', kind: 'percentage', percent: 15, category_id: 'casa' })).toEqual({
      code: 'CASA15',
      kind: 'percentage',
      percent: 15,
      categoryId: 'casa',
    })
  })

  it('converte cupom de valor fixo', () => {
    expect(toCoupon({ code: 'MENOS30', kind: 'fixed', amount_in_cents: 3000, minimum_in_cents: 15000 })).toEqual({
      code: 'MENOS30',
      kind: 'fixed',
      amountInCents: 3000,
      minimumInCents: 15000,
    })
  })

  it('converte expires_at (ISO) em milissegundos: o domínio não lida com texto de data', () => {
    const coupon = toCoupon({ code: 'NATAL2025', kind: 'percentage', percent: 10, expires_at: '2025-12-26T03:00:00.000Z' })
    expect(coupon.expiresAt).toBe(Date.UTC(2025, 11, 26, 3))
  })
})
