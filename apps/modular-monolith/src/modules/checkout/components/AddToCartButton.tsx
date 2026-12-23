import { Button } from '@/shared/ui'
import { useAddToCart } from '../api/cart.mutations'
import styles from './AddToCartButton.module.css'

/**
 * Exportado pela API pública: o catálogo usa este botão no card e no detalhe do produto.
 * O botão não é desabilitado durante a requisição: cada clique conta, e as adições entram em fila.
 */
export function AddToCartButton({ productId }: { productId: string }) {
  const mutation = useAddToCart()
  return (
    <div className={styles.wrapper}>
      <Button onClick={() => mutation.mutate(productId)}>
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
