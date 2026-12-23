import { create } from 'zustand'
import type { Coupon } from '@/domain/pricing/coupon'

type AppliedCouponState = {
  coupon: Coupon | null
  apply: (coupon: Coupon) => void
  remove: () => void
}

/**
 * Estado de tela: qual cupom a pessoa aplicou. Sem persist: some no reload, como o carrinho.
 * A validade e o desconto são recalculados por pricing.priceCart quando o carrinho ou o cupom mudam.
 */
export const useAppliedCouponStore = create<AppliedCouponState>()((set) => ({
  coupon: null,
  apply: (coupon) => set({ coupon }),
  remove: () => set({ coupon: null }),
}))
