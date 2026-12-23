import { Link } from 'react-router'
import { calculateCartTotals } from '@/domain/cart/totals'
import { paths } from '@/presentation/app/paths'
import styles from './CartBadge.module.css'
import { useCart } from './queries'

export function CartBadge() {
  const cart = useCart()
  const count = cart.data ? calculateCartTotals(cart.data.items).itemCount : 0
  return (
    <Link to={paths.cart()} className={styles.badge} aria-label={`Carrinho com ${count} ${count === 1 ? 'item' : 'itens'}`}>
      Carrinho <span className={styles.count}>{count}</span>
    </Link>
  )
}
