import { Link } from 'react-router'
import { paths } from '@/shared/routes'
import { useCartQuery } from '../api/cart.queries'
import { calculateCartTotals } from '../model/totals'
import styles from './CartBadge.module.css'

/** Mini-carrinho do header. Exportado pela API pública; o shell o encaixa no header. */
export function CartBadge() {
  const cart = useCartQuery()
  const count = cart.data ? calculateCartTotals(cart.data.items).itemCount : 0
  return (
    <Link
      to={paths.cart()}
      className={styles.badge}
      aria-label={`Carrinho com ${count} ${count === 1 ? 'item' : 'itens'}`}
    >
      Carrinho <span className={styles.count}>{count}</span>
    </Link>
  )
}
