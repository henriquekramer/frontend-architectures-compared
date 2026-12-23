import { Link } from 'react-router'
import { calculateCartTotals, CartItemRow, useCartQuery } from '@/entities/cart'
import { CartQuantityControl } from '@/features/checkout/change-quantity'
import { RemoveFromCartButton } from '@/features/checkout/remove-item'
import { formatCurrency } from '@/shared/lib'
import { paths } from '@/shared/routes'
import { EmptyState, ErrorState, Spinner } from '@/shared/ui'
import styles from './CartSummary.module.css'

export function CartSummary() {
  const cart = useCartQuery()

  if (cart.isPending) return <Spinner label="Carregando carrinho" />
  if (cart.isError) return <ErrorState message={cart.error.message} onRetry={() => void cart.refetch()} />
  if (cart.data.items.length === 0) {
    return (
      <EmptyState
        title="Seu carrinho está vazio"
        description="Explore o catálogo e adicione produtos."
        action={<Link to={paths.catalog()}>Ver produtos</Link>}
      />
    )
  }

  const totals = calculateCartTotals(cart.data.items)
  return (
    <section aria-label="Resumo do carrinho">
      <ul className={styles.list}>
        {cart.data.items.map((item) => (
          <CartItemRow
            key={item.product.id}
            item={item}
            actions={
              <>
                <CartQuantityControl productId={item.product.id} quantity={item.quantity} />
                <RemoveFromCartButton productId={item.product.id} />
              </>
            }
          />
        ))}
      </ul>
      <footer className={styles.footer}>
        <span>
          {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'itens'}
        </span>
        <strong>Total: {formatCurrency(totals.subtotalInCents)}</strong>
      </footer>
    </section>
  )
}
