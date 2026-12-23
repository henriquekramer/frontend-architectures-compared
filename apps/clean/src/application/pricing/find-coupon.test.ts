import { fixedClock, TEST_NOW } from '@test/fakes/fixed-clock'
import { InMemoryCouponRepository } from '@test/fakes/in-memory-coupon-repository'
import { coupons } from '@test/fixtures/coupons'
import { describe, expect, it, vi } from 'vitest'
import { CouponExpiredError, CouponNotFoundError } from './errors'
import { findCoupon } from './find-coupon'

// Sem MSW: o repositório é um fake em memória e o relógio é fixo.
function setup(now = TEST_NOW) {
  const couponRepository = new InMemoryCouponRepository(Object.values(coupons))
  const findByCode = vi.spyOn(couponRepository, 'findByCode')
  return { find: findCoupon({ couponRepository, clock: fixedClock(now) }), findByCode }
}

describe('findCoupon', () => {
  it('normaliza o código antes de buscar', async () => {
    const { find, findByCode } = setup()
    await expect(find('  bemvindo10 ')).resolves.toEqual(coupons.welcome10)
    expect(findByCode).toHaveBeenCalledWith('BEMVINDO10')
  })

  it('código vazio: não encontrado, sem consultar o repositório', async () => {
    const { find, findByCode } = setup()
    await expect(find('   ')).rejects.toBeInstanceOf(CouponNotFoundError)
    expect(findByCode).not.toHaveBeenCalled()
  })

  it('código desconhecido: CouponNotFoundError', async () => {
    const { find } = setup()
    await expect(find('NAOEXISTE')).rejects.toBeInstanceOf(CouponNotFoundError)
  })

  it('vencido segundo o relógio: CouponExpiredError', async () => {
    const { find } = setup()
    await expect(find('NATAL2025')).rejects.toBeInstanceOf(CouponExpiredError)
  })

  it('antes do vencimento, o mesmo cupom é válido', async () => {
    const { find } = setup(Date.UTC(2025, 11, 1))
    await expect(find('natal2025')).resolves.toEqual(coupons.christmas2025)
  })
})
