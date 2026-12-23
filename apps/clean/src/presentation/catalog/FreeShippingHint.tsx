import type { Product } from '@/domain/catalog/product'
import type { FreeShippingHint as Hint } from '@/domain/pricing/price-cart'
import { useUseCases } from '@/presentation/app/use-cases-context'
import { useAppliedCouponStore } from '@/presentation/cart/applied-coupon-store'
import { useCart } from '@/presentation/cart/queries'
import { formatCurrency } from '@/presentation/ui/format/format-currency'
import styles from './FreeShippingHint.module.css'

/**
 * O Catálogo usa um caso de uso do Checkout (pricing.freeShippingHint) pela porta de entrada,
 * com os dados do carrinho que o Checkout expõe em hooks. Nenhuma regra de frete fica aqui.
 */
export function FreeShippingHint({ product }: { product: Product }) {
  const { pricing } = useUseCases()
  const cart = useCart()
  const coupon = useAppliedCouponStore((state) => state.coupon)

  if (!cart.data) return null
  return <p className={styles.hint}>{describeHint(pricing.freeShippingHint({ cart: cart.data, coupon, product }))}</p>
}

function describeHint(hint: Hint): string {
  switch (hint.kind) {
    case 'already-free':
      return 'Seu carrinho já tem frete grátis'
    case 'becomes-free':
      return 'Adicionando este produto, seu frete fica grátis'
    case 'missing':
      return `Faltam ${formatCurrency(hint.missingInCents)} para o frete grátis`
  }
}
