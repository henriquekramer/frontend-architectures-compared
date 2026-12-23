import type { Cents } from '@/domain/shared/money'
import type { CartItem } from './cart'

export type CartTotals = {
  itemCount: number
  itemsTotalInCents: Cents
}

export function calculateLineTotal(item: CartItem): Cents {
  return item.product.priceInCents * item.quantity
}

export function calculateCartTotals(items: CartItem[]): CartTotals {
  return items.reduce<CartTotals>(
    (totals, item) => ({
      itemCount: totals.itemCount + item.quantity,
      itemsTotalInCents: totals.itemsTotalInCents + calculateLineTotal(item),
    }),
    { itemCount: 0, itemsTotalInCents: 0 },
  )
}
