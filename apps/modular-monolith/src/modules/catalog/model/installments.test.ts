import { describe, expect, it } from 'vitest'
import { getInstallmentPlan } from './installments'

describe('getInstallmentPlan', () => {
  it('não parcela quando a parcela mínima (R$ 50) não permite ao menos 2 vezes', () => {
    expect(getInstallmentPlan(4999)).toBeNull()
    expect(getInstallmentPlan(9990)).toBeNull()
  })

  it('parcela respeitando a parcela mínima', () => {
    expect(getInstallmentPlan(10000)).toEqual({ count: 2, valueInCents: 5000 })
    expect(getInstallmentPlan(45900)).toEqual({ count: 9, valueInCents: 5100 })
  })

  it('limita a 10 parcelas', () => {
    expect(getInstallmentPlan(149900)).toEqual({ count: 10, valueInCents: 14990 })
  })
})
