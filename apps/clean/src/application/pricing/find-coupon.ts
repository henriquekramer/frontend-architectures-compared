import type { Clock } from '@/application/shared/clock'
import { isExpired, normalizeCouponCode } from '@/domain/pricing/coupon'
import { CouponExpiredError, CouponNotFoundError } from './errors'
import type { CouponRepository } from './ports'
import type { PricingUseCases } from './use-cases'

export const findCoupon =
  ({ couponRepository, clock }: { couponRepository: CouponRepository; clock: Clock }): PricingUseCases['findCoupon'] =>
  async (code) => {
    const normalized = normalizeCouponCode(code)
    const coupon = normalized ? await couponRepository.findByCode(normalized) : null
    if (!coupon) throw new CouponNotFoundError(normalized)
    if (isExpired(coupon, clock.now())) throw new CouponExpiredError(coupon.code)
    return coupon
  }
