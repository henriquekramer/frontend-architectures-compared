import type { Coupon } from '@/domain/pricing/coupon'

export interface CouponRepository {
  /** null quando o código não existe. O código chega já normalizado. */
  findByCode(code: string): Promise<Coupon | null>
}
