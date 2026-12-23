import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { CartItem } from '@/domain/cart/cart'
import { calculateLineTotal } from '@/domain/cart/totals'
import { paths } from '@/presentation/app/paths'
import { formatCurrency } from '@/presentation/ui/format/format-currency'
import styles from './CartItemRow.module.css'

export function CartItemRow({ item, actions }: { item: CartItem; actions?: ReactNode }) {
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
      {actions && <div className={styles.actions}>{actions}</div>}
      <strong className={styles.total}>{formatCurrency(calculateLineTotal(item))}</strong>
    </li>
  )
}
