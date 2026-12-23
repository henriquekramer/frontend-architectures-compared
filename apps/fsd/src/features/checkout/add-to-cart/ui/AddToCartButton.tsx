import { Button } from '@/shared/ui'
import { useAddToCart } from '../model/use-add-to-cart'
import styles from './AddToCartButton.module.css'

export function AddToCartButton({ productId }: { productId: string }) {
  const mutation = useAddToCart()
  return (
    <div className={styles.wrapper}>
      <Button onClick={() => mutation.mutate(productId)} disabled={mutation.isPending}>
        {mutation.isPending ? 'Adicionando…' : 'Adicionar ao carrinho'}
      </Button>
      {mutation.isSuccess && (
        <span role="status" className={styles.success}>
          Adicionado!
        </span>
      )}
      {mutation.isError && (
        <span role="alert" className={styles.error}>
          {mutation.error.message}
        </span>
      )}
    </div>
  )
}
