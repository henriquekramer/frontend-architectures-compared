import type { FormEvent } from 'react'
import { Button, Input } from '@/presentation/ui'
import { useAppliedCouponStore } from './applied-coupon-store'
import styles from './CouponForm.module.css'
import { cartErrorMessage } from './error-messages'
import { useApplyCoupon } from './queries'

export function CouponForm() {
  const coupon = useAppliedCouponStore((state) => state.coupon)
  const remove = useAppliedCouponStore((state) => state.remove)
  const mutation = useApplyCoupon()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    mutation.mutate(String(new FormData(event.currentTarget).get('coupon') ?? ''))
  }

  function handleRemove() {
    remove()
    mutation.reset()
  }

  if (coupon) {
    return (
      <div className={styles.applied}>
        <span>
          Cupom em uso: <strong>{coupon.code}</strong>
        </span>
        <Button variant="ghost" onClick={handleRemove}>
          Remover cupom
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <Input label="Cupom de desconto" name="coupon" autoComplete="off" />
      <Button type="submit" variant="secondary" disabled={mutation.isPending}>
        {mutation.isPending ? 'Aplicando…' : 'Aplicar'}
      </Button>
      {mutation.isError && (
        <p role="alert" className={styles.error}>
          {cartErrorMessage(mutation.error)}
        </p>
      )}
    </form>
  )
}
