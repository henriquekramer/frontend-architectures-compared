import { endSession } from '@/application/account/end-session'
import { getCurrentUser } from '@/application/account/get-current-user'
import { login } from '@/application/account/login'
import { getSession, subscribeSession } from '@/application/account/session'
import { addToCart } from '@/application/cart/add-to-cart'
import { changeQuantity } from '@/application/cart/change-quantity'
import { getCart } from '@/application/cart/get-cart'
import { removeFromCart } from '@/application/cart/remove-from-cart'
import { getProduct } from '@/application/catalog/get-product'
import { listCategories } from '@/application/catalog/list-categories'
import { listProducts } from '@/application/catalog/list-products'
import { findCoupon } from '@/application/pricing/find-coupon'
import { freeShippingHint } from '@/application/pricing/free-shipping-hint'
import { priceCart } from '@/application/pricing/price-cart'
import type { UseCases } from '@/application/use-cases'
import type { Session } from '@/domain/account/session'
import type { Cart } from '@/domain/cart/cart'
import type { Product } from '@/domain/catalog/product'
import type { Coupon } from '@/domain/pricing/coupon'
import { coupons as defaultCoupons } from '../fixtures/coupons'
import { products as defaultProducts } from '../fixtures/products'
import { fixedClock, TEST_NOW } from './fixed-clock'
import { demoCredentials, demoSession, InMemoryAuthGateway } from './in-memory-auth-gateway'
import { InMemoryCartRepository } from './in-memory-cart-repository'
import { InMemoryCouponRepository } from './in-memory-coupon-repository'
import { InMemoryProductRepository } from './in-memory-product-repository'
import { InMemorySessionStorage } from './in-memory-session-storage'
import { InMemoryUserRepository } from './in-memory-user-repository'

type Options = {
  products?: Product[]
  cart?: Cart
  coupons?: Coupon[]
  now?: number
  session?: Session | null
}

/**
 * Uma "composition root" de teste: os mesmos casos de uso do app, sobre adapters em memória.
 * Sem MSW e sem rede: é a troca de adapter que o Clean permite.
 */
export function createInMemoryUseCases(options: Options = {}) {
  const catalogProducts = options.products ?? Object.values(defaultProducts)
  const clock = fixedClock(options.now ?? TEST_NOW)
  const sessionStorage = new InMemorySessionStorage(options.session ?? null)
  const productRepository = new InMemoryProductRepository(catalogProducts)
  const cartRepository = new InMemoryCartRepository(catalogProducts, options.cart)
  const couponRepository = new InMemoryCouponRepository(options.coupons ?? Object.values(defaultCoupons))
  const authGateway = new InMemoryAuthGateway([{ credentials: demoCredentials, session: demoSession }])
  const userRepository = new InMemoryUserRepository(sessionStorage)

  const useCases: UseCases = {
    catalog: {
      listProducts: listProducts({ productRepository }),
      getProduct: getProduct({ productRepository }),
      listCategories: listCategories({ productRepository }),
    },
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
    account: {
      login: login({ authGateway, sessionStorage }),
      endSession: endSession({ sessionStorage }),
      getSession: getSession({ sessionStorage }),
      subscribeSession: subscribeSession({ sessionStorage }),
      getCurrentUser: getCurrentUser({ userRepository }),
    },
  }
  return { useCases, sessionStorage, cartRepository }
}
