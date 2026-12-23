import type { CouponRepository } from '@/application/pricing/ports'
import type { Coupon } from '@/domain/pricing/coupon'

export class InMemoryCouponRepository implements CouponRepository {
  private readonly coupons: Coupon[]

  constructor(coupons: Coupon[]) {
    this.coupons = coupons
  }

  async findByCode(code: string) {
    return this.coupons.find((coupon) => coupon.code === code) ?? null
  }
}
