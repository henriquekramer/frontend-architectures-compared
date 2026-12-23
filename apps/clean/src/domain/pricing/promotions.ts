import type { CartItem } from '@/domain/cart/cart'
import type { Product } from '@/domain/catalog/product'
import type { Cents } from '@/domain/shared/money'

/** Política fixa da loja: a cada 3 livros, o mais barato do grupo sai de graça. */
export const BUY_3_PAY_2 = {
  categoryId: 'livros',
  groupSize: 3,
  label: 'Leve 3, pague 2 (Livros)',
  badge: 'Leve 3, pague 2',
} as const

export type PromotionDiscount = {
  label: string
  categoryId: string
  discountInCents: Cents
}

/** Selo exibido no card e no detalhe do produto. */
export function promotionFor(product: Product): { label: string } | null {
  return product.categoryId === BUY_3_PAY_2.categoryId ? { label: BUY_3_PAY_2.badge } : null
}

export function applyBuy3Pay2(items: CartItem[]): PromotionDiscount | null {
  // Uma entrada por unidade, da mais cara para a mais barata.
  const unitPrices = items
    .filter((item) => item.product.categoryId === BUY_3_PAY_2.categoryId)
    .flatMap((item) => Array.from({ length: item.quantity }, () => item.product.priceInCents))
    .sort((a, b) => b - a)

  let discountInCents = 0
  for (let end = BUY_3_PAY_2.groupSize; end <= unitPrices.length; end += BUY_3_PAY_2.groupSize) {
    discountInCents += unitPrices[end - 1] ?? 0
  }

  if (discountInCents === 0) return null
  return { label: BUY_3_PAY_2.label, categoryId: BUY_3_PAY_2.categoryId, discountInCents }
}
