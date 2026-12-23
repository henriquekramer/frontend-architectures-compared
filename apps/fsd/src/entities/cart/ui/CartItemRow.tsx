import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { formatCurrency } from '@/shared/lib'
import { paths } from '@/shared/routes'
import { calculateLineTotal } from '../model/totals'
import type { CartItem } from '../model/types'
import styles from './CartItemRow.module.css'

type CartItemRowProps = {
  item: CartItem
  /** Slot para controles (quantidade, remover), injetados pelo widget. */
  actions?: ReactNode
}

export function CartItemRow({ item, actions }: CartItemRowProps) {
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
