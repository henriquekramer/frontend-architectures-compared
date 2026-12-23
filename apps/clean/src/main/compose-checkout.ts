import { addToCart } from '@/application/cart/add-to-cart'
import { changeQuantity } from '@/application/cart/change-quantity'
import { getCart } from '@/application/cart/get-cart'
import { removeFromCart } from '@/application/cart/remove-from-cart'
import { findCoupon } from '@/application/pricing/find-coupon'
import { freeShippingHint } from '@/application/pricing/free-shipping-hint'
import { priceCart } from '@/application/pricing/price-cart'
import type { Clock } from '@/application/shared/clock'
import type { UseCases } from '@/application/use-cases'
import { HttpCartRepository } from '@/infrastructure/cart/http-cart-repository'
import type { HttpClient } from '@/infrastructure/http/http-client'
import { HttpCouponRepository } from '@/infrastructure/pricing/http-coupon-repository'

/** Squad Checkout: carrinho e preço. */
export function composeCheckout({ http, clock }: { http: HttpClient; clock: Clock }): Pick<UseCases, 'cart' | 'pricing'> {
  const cartRepository = new HttpCartRepository(http)
  const couponRepository = new HttpCouponRepository(http)
  return {
    cart: {
      getCart: getCart({ cartRepository }),
      addToCart: addToCart({ cartRepository }),
      changeQuantity: changeQuantity({ cartRepository }),
      removeFromCart: removeFromCart({ cartRepository }),
    },
    pricing: {
      findCoupon: findCoupon({ couponRepository, clock }),
      priceCart: priceCart({ clock }),
      freeShippingHint: freeShippingHint({ clock }),
    },
  }
}
