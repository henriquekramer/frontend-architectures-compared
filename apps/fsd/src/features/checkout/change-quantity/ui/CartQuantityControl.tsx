import { Button } from '@/shared/ui'
import { useChangeCartQuantity } from '../model/use-change-cart-quantity'
import styles from './CartQuantityControl.module.css'

const MIN_QUANTITY = 1

export function CartQuantityControl({ productId, quantity }: { productId: string; quantity: number }) {
  const mutation = useChangeCartQuantity()
  const change = (next: number) => mutation.mutate({ productId, quantity: next })

  return (
    <div className={styles.control}>
      <Button
        variant="secondary"
        aria-label="Diminuir quantidade"
        disabled={quantity <= MIN_QUANTITY || mutation.isPending}
        onClick={() => change(quantity - 1)}
      >
        −
      </Button>
      <span className={styles.value} aria-live="polite">
        {quantity}
      </span>
      <Button
        variant="secondary"
        aria-label="Aumentar quantidade"
        disabled={mutation.isPending}
        onClick={() => change(quantity + 1)}
      >
        +
      </Button>
      {mutation.isError && (
        <span role="alert" className={styles.error}>
          {mutation.error.message}
        </span>
      )}
    </div>
  )
}
