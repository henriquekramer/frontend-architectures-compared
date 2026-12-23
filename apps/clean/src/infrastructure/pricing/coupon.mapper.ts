import type { Coupon } from '@/domain/pricing/coupon'
import type { CouponDto } from './coupon.dto'

/** Campos opcionais ausentes no DTO ficam ausentes no domínio (não viram undefined explícito). */
export function toCoupon(dto: CouponDto): Coupon {
  const common = {
    code: dto.code,
    ...(dto.minimum_in_cents !== undefined && { minimumInCents: dto.minimum_in_cents }),
    ...(dto.expires_at !== undefined && { expiresAt: Date.parse(dto.expires_at) }),
  }
  if (dto.kind === 'fixed') {
    return { ...common, kind: 'fixed', amountInCents: dto.amount_in_cents ?? 0 }
  }
  return {
    ...common,
    kind: 'percentage',
    percent: dto.percent ?? 0,
    ...(dto.category_id !== undefined && { categoryId: dto.category_id }),
  }
}
