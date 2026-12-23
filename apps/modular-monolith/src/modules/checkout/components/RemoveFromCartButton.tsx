import { Button } from '@/shared/ui'
import { useRemoveFromCart } from '../api/cart.mutations'

export function RemoveFromCartButton({ productId }: { productId: string }) {
  const mutation = useRemoveFromCart()
  return (
    <>
      <Button variant="ghost" disabled={mutation.isPending} onClick={() => mutation.mutate(productId)}>
        Remover
      </Button>
      {mutation.isError && <span role="alert">{mutation.error.message}</span>}
    </>
  )
}
