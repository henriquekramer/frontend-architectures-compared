import type { Cart } from '@/domain/cart/cart'
import type { Product } from '@/domain/catalog/product'
import type { Coupon } from '@/domain/pricing/coupon'
import type { CartPricing, FreeShippingHint } from '@/domain/pricing/price-cart'

export type PricingUseCases = {
  /** Busca e valida o cupom. Lança CouponNotFoundError ou CouponExpiredError. */
  findCoupon: (code: string) => Promise<Coupon>
  /** Síncrono: só regra de domínio, com o "agora" do Clock. */
  priceCart: (input: { cart: Cart; coupon: Coupon | null }) => CartPricing
  freeShippingHint: (input: { cart: Cart; coupon: Coupon | null; product: Product }) => FreeShippingHint
}
