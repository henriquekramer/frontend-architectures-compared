import type { Coupon } from '@/domain/pricing/coupon'

/** Os mesmos cupons do seed do backend falso (mocks/seed.ts), já no formato do domínio. */
export const coupons = {
  welcome10: { code: 'BEMVINDO10', kind: 'percentage', percent: 10, minimumInCents: 10000 },
  minus30: { code: 'MENOS30', kind: 'fixed', amountInCents: 3000, minimumInCents: 15000 },
  home15: { code: 'CASA15', kind: 'percentage', percent: 15, categoryId: 'casa' },
  christmas2025: { code: 'NATAL2025', kind: 'percentage', percent: 10, expiresAt: Date.UTC(2025, 11, 26, 3) },
} satisfies Record<string, Coupon>
