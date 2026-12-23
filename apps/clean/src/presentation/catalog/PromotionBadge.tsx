import type { Product } from '@/domain/catalog/product'
import { promotionFor } from '@/domain/pricing/promotions'
import styles from './PromotionBadge.module.css'

/** A regra do selo é do domínio de preço (Checkout); o Catálogo só a desenha. */
export function PromotionBadge({ product }: { product: Product }) {
  const promotion = promotionFor(product)
  if (!promotion) return null
  return <span className={styles.badge}>{promotion.label}</span>
}
