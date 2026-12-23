import { Link } from 'react-router'
import { formatCurrency } from '@/shared/lib'
import { paths } from '@/shared/routes'
import { calculateLineTotal } from '../model/totals'
import type { CartItem } from '../model/types'
import { CartQuantityControl } from './CartQuantityControl'
import styles from './CartItemRow.module.css'
import { RemoveFromCartButton } from './RemoveFromCartButton'

/**
 * Tudo aqui é do mesmo módulo, então a linha usa os controles diretamente (imports relativos).
 * O link para o produto vem do contrato de URLs (shared/routes), sem depender do catálogo.
 */
export function CartItemRow({ item }: { item: CartItem }) {
  const { product } = item
  return (
    <li className={styles.row} aria-label={product.name}>
      <img src={product.imageUrl} alt="" className={styles.image} />
      <div className={styles.info}>
        <Link to={paths.product(product.id)} className={styles.name}>
          {product.name}
        </Link>
        <span className={styles.unit}>{formatCurrency(product.priceInCents)} cada</span>
      </div>
      <div className={styles.actions}>
        <CartQuantityControl productId={product.id} quantity={item.quantity} />
        <RemoveFromCartButton productId={product.id} />
      </div>
      <strong className={styles.total}>{formatCurrency(calculateLineTotal(item))}</strong>
    </li>
  )
}
