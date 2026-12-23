import type { Cart, CartItem } from '@/domain/cart/cart'
import { calculateCartTotals, calculateLineTotal } from '@/domain/cart/totals'
import type { Product } from '@/domain/catalog/product'
import type { Cents } from '@/domain/shared/money'
import { evaluateCoupon, type Coupon, type CouponOutcome } from './coupon'
import { applyBuy3Pay2, type PromotionDiscount } from './promotions'
import { calculateShipping } from './shipping'

export type CartPricing = {
  itemsTotalInCents: Cents
  promotions: { label: string; discountInCents: Cents }[]
  coupon: { code: string; outcome: CouponOutcome } | null
  shippingInCents: Cents
  /** 0 quando o frete já é grátis ou o carrinho está vazio. */
  missingForFreeShippingInCents: Cents
  totalInCents: Cents
}

/**
 * Ordem de aplicação: soma dos itens → promoção automática → cupom → frete.
 * Um cupom por vez; o total nunca fica negativo.
 */
export function priceCart(cart: Cart, coupon: Coupon | null, now: number): CartPricing {
  const { itemsTotalInCents } = calculateCartTotals(cart.items)
  const promotion = applyBuy3Pay2(cart.items)
  const promotionDiscount = promotion?.discountInCents ?? 0

  const outcome = coupon ? evaluateCoupon(coupon, netTotalsByCategory(cart.items, promotion), now) : null
  const couponDiscount = outcome?.status === 'applied' ? outcome.discountInCents : 0

  const afterDiscounts = Math.max(0, itemsTotalInCents - promotionDiscount - couponDiscount)
  const shipping = calculateShipping(afterDiscounts, cart.items.length === 0)

  return {
    itemsTotalInCents,
    promotions: promotion ? [{ label: promotion.label, discountInCents: promotion.discountInCents }] : [],
    coupon: coupon && outcome ? { code: coupon.code, outcome } : null,
    shippingInCents: shipping.shippingInCents,
    missingForFreeShippingInCents: shipping.missingForFreeShippingInCents,
    totalInCents: afterDiscounts + shipping.shippingInCents,
  }
}

export type FreeShippingHint = { kind: 'already-free' } | { kind: 'becomes-free' } | { kind: 'missing'; missingInCents: Cents }

/** Simula o carrinho com mais 1 unidade do produto, para a página do produto. */
export function freeShippingHint(cart: Cart, coupon: Coupon | null, product: Product, now: number): FreeShippingHint {
  const current = priceCart(cart, coupon, now)
  if (cart.items.length > 0 && current.shippingInCents === 0) return { kind: 'already-free' }

  const next = priceCart(withOneMore(cart, product), coupon, now)
  if (next.shippingInCents === 0) return { kind: 'becomes-free' }
  return { kind: 'missing', missingInCents: next.missingForFreeShippingInCents }
}

function netTotalsByCategory(items: CartItem[], promotion: PromotionDiscount | null): Map<string, Cents> {
  const totals = new Map<string, Cents>()
  for (const item of items) {
    const { categoryId } = item.product
    totals.set(categoryId, (totals.get(categoryId) ?? 0) + calculateLineTotal(item))
  }
  if (promotion) {
    totals.set(promotion.categoryId, (totals.get(promotion.categoryId) ?? 0) - promotion.discountInCents)
  }
  return totals
}

function withOneMore(cart: Cart, product: Product): Cart {
  const exists = cart.items.some((item) => item.product.id === product.id)
  return {
    items: exists
      ? cart.items.map((item) => (item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item))
      : [...cart.items, { product, quantity: 1 }],
  }
}
