import type { Product } from '@/domain/catalog/product'

export type CartItem = {
  product: Product
  quantity: number
}

export type Cart = {
  items: CartItem[]
}

export const MIN_QUANTITY = 1

export function isValidQuantity(quantity: number): boolean {
  return Number.isInteger(quantity) && quantity >= MIN_QUANTITY
}
