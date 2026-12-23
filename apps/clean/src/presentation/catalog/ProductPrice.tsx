import { getInstallmentPlan } from '@/domain/catalog/installments'
import { formatCurrency } from '@/presentation/ui/format/format-currency'
import styles from './ProductPrice.module.css'

export function ProductPrice({ priceInCents }: { priceInCents: number }) {
  const plan = getInstallmentPlan(priceInCents)
  return (
    <p className={styles.price}>
      <strong className={styles.value}>{formatCurrency(priceInCents)}</strong>
      {plan && (
        <span className={styles.installments}>
          ou {plan.count}x de {formatCurrency(plan.valueInCents)} sem juros
        </span>
      )}
    </p>
  )
}
