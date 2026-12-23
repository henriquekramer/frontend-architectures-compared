import type { Cents } from '@/domain/shared/money'

export type Coupon =
  | {
      code: string
      kind: 'percentage'
      percent: number
      minimumInCents?: Cents
      /** Só os itens desta categoria recebem o desconto. */
      categoryId?: string
      /** Milissegundos (epoch). A partir deste instante o cupom está vencido. */
      expiresAt?: number
    }
  | {
      code: string
      kind: 'fixed'
      amountInCents: Cents
      minimumInCents?: Cents
      expiresAt?: number
    }

export type CouponOutcome =
  | { status: 'applied'; discountInCents: Cents }
  | { status: 'below-minimum'; missingInCents: Cents }
  | { status: 'no-eligible-items' }
  | { status: 'expired' }

export function normalizeCouponCode(code: string): string {
  return code.trim().toUpperCase()
}

/** O "agora" vem de fora (port Clock): o domínio nunca lê o relógio. */
export function isExpired(coupon: Coupon, now: number): boolean {
  return coupon.expiresAt !== undefined && coupon.expiresAt <= now
}

/**
 * Avalia o cupom sobre o carrinho já com as promoções automáticas.
 * `netByCategory` é o valor de cada categoria depois dessas promoções.
 */
export function evaluateCoupon(coupon: Coupon, netByCategory: ReadonlyMap<string, Cents>, now: number): CouponOutcome {
  if (isExpired(coupon, now)) return { status: 'expired' }

  const total = [...netByCategory.values()].reduce((sum, value) => sum + value, 0)
  if (coupon.minimumInCents !== undefined && total < coupon.minimumInCents) {
    return { status: 'below-minimum', missingInCents: coupon.minimumInCents - total }
  }

  const base =
    coupon.kind === 'percentage' && coupon.categoryId !== undefined ? (netByCategory.get(coupon.categoryId) ?? 0) : total
  if (base <= 0) return { status: 'no-eligible-items' }

  const discountInCents =
    coupon.kind === 'percentage' ? Math.round((base * coupon.percent) / 100) : Math.min(coupon.amountInCents, base)
  return { status: 'applied', discountInCents }
}
