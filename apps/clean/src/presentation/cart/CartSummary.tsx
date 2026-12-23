import { Link } from 'react-router'
import { calculateCartTotals } from '@/domain/cart/totals'
import type { CouponOutcome } from '@/domain/pricing/coupon'
import type { CartPricing } from '@/domain/pricing/price-cart'
import { genericErrorMessage } from '@/presentation/app/error-messages'
import { paths } from '@/presentation/app/paths'
import { EmptyState, ErrorState, Spinner } from '@/presentation/ui'
import { formatCurrency } from '@/presentation/ui/format/format-currency'
import { CartItemRow } from './CartItemRow'
import { CartQuantityControl } from './CartQuantityControl'
import styles from './CartSummary.module.css'
import { CouponForm } from './CouponForm'
import { useCartPricing } from './queries'
import { RemoveFromCartButton } from './RemoveFromCartButton'

export function CartSummary() {
  const { cartQuery, pricing } = useCartPricing()

  if (cartQuery.isPending) return <Spinner label="Carregando carrinho" />
  if (cartQuery.isError) {
    return <ErrorState message={genericErrorMessage(cartQuery.error)} onRetry={() => void cartQuery.refetch()} />
  }

  const { items } = cartQuery.data
  if (items.length === 0 || !pricing) {
    return (
      <EmptyState
        title="Seu carrinho está vazio"
        description="Explore o catálogo e adicione produtos."
        action={<Link to={paths.catalog()}>Ver produtos</Link>}
      />
    )
  }

  return (
    <section aria-label="Resumo do carrinho">
      <ul className={styles.list}>
        {items.map((item) => (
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
      <div className={styles.pricing}>
        <CouponForm />
        <PricingLines pricing={pricing} itemCount={calculateCartTotals(items).itemCount} />
      </div>
    </section>
  )
}

const minus = (cents: number) => `− ${formatCurrency(cents)}`

/** A tela só desenha o resultado de pricing.priceCart: nenhuma conta é feita aqui. */
function PricingLines({ pricing, itemCount }: { pricing: CartPricing; itemCount: number }) {
  const couponNote = pricing.coupon ? describeCouponOutcome(pricing.coupon.outcome) : null
  return (
    <>
      <ul className={styles.lines} aria-label="Valores do pedido">
        <li className={styles.line}>
          <span>
            Soma dos itens ({itemCount} {itemCount === 1 ? 'item' : 'itens'})
          </span>
          <span>{formatCurrency(pricing.itemsTotalInCents)}</span>
        </li>
        {pricing.promotions.map((promotion) => (
          <li key={promotion.label} className={styles.line}>
            <span>{promotion.label}</span>
            <span className={styles.discount}>{minus(promotion.discountInCents)}</span>
          </li>
        ))}
        {pricing.coupon && (
          <li className={styles.line}>
            <span>Cupom {pricing.coupon.code}</span>
            {pricing.coupon.outcome.status === 'applied' ? (
              <span className={styles.discount}>{minus(pricing.coupon.outcome.discountInCents)}</span>
            ) : (
              <span>não aplicado</span>
            )}
          </li>
        )}
        <li className={styles.line}>
          <span>Frete</span>
          <span>{pricing.shippingInCents === 0 ? 'grátis' : formatCurrency(pricing.shippingInCents)}</span>
        </li>
      </ul>
      {couponNote && <p className={styles.note}>{couponNote}</p>}
      {pricing.missingForFreeShippingInCents > 0 && (
        <p className={styles.note}>Faltam {formatCurrency(pricing.missingForFreeShippingInCents)} para o frete grátis</p>
      )}
      <footer className={styles.footer}>
        <strong>Total: {formatCurrency(pricing.totalInCents)}</strong>
      </footer>
    </>
  )
}

function describeCouponOutcome(outcome: CouponOutcome): string | null {
  switch (outcome.status) {
    case 'below-minimum':
      return `Faltam ${formatCurrency(outcome.missingInCents)} para usar este cupom`
    case 'no-eligible-items':
      return 'Nenhum item elegível para este cupom'
    case 'expired':
      return 'Cupom expirado'
    case 'applied':
      return null
  }
}
