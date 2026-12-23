import { Button } from '@/presentation/ui'
import { cartErrorMessage } from './error-messages'
import { useRemoveFromCart } from './queries'

export function RemoveFromCartButton({ productId }: { productId: string }) {
  const mutation = useRemoveFromCart()
  return (
    <>
      <Button variant="ghost" disabled={mutation.isPending} onClick={() => mutation.mutate(productId)}>
        Remover
      </Button>
      {mutation.isError && <span role="alert">{cartErrorMessage(mutation.error)}</span>}
    </>
  )
}
