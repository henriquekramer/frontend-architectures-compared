import { MIN_QUANTITY } from '@/domain/cart/cart'
import { Button } from '@/presentation/ui'
import styles from './CartQuantityControl.module.css'
import { cartErrorMessage } from './error-messages'
import { useChangeQuantity } from './queries'

export function CartQuantityControl({ productId, quantity }: { productId: string; quantity: number }) {
  const mutation = useChangeQuantity()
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
          {cartErrorMessage(mutation.error)}
        </span>
      )}
    </div>
  )
}
