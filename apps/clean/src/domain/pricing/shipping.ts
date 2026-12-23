import type { Cents } from '@/domain/shared/money'

export const SHIPPING_FEE_IN_CENTS = 1990
export const FREE_SHIPPING_THRESHOLD_IN_CENTS = 20000

/** Frete fixo, grátis a partir do limite. O valor comparado já tem todos os descontos. */
export function calculateShipping(
  valueAfterDiscountsInCents: Cents,
  isEmpty: boolean,
): { shippingInCents: Cents; missingForFreeShippingInCents: Cents } {
  if (isEmpty || valueAfterDiscountsInCents >= FREE_SHIPPING_THRESHOLD_IN_CENTS) {
    return { shippingInCents: 0, missingForFreeShippingInCents: 0 }
  }
  return {
    shippingInCents: SHIPPING_FEE_IN_CENTS,
    missingForFreeShippingInCents: FREE_SHIPPING_THRESHOLD_IN_CENTS - valueAfterDiscountsInCents,
  }
}
