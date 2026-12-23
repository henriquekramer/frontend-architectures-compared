import type { CartItem } from './types'

export type CartTotals = {
  itemCount: number
  subtotalInCents: number
}

export function calculateLineTotal(item: CartItem): number {
  return item.product.priceInCents * item.quantity
}

export function calculateCartTotals(items: CartItem[]): CartTotals {
  return items.reduce<CartTotals>(
    (totals, item) => ({
      itemCount: totals.itemCount + item.quantity,
      subtotalInCents: totals.subtotalInCents + calculateLineTotal(item),
    }),
    { itemCount: 0, subtotalInCents: 0 },
  )
}
