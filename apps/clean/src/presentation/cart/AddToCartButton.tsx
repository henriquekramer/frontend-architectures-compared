import { Button } from '@/presentation/ui'
import styles from './AddToCartButton.module.css'
import { cartErrorMessage } from './error-messages'
import { useAddToCart } from './queries'

/**
 * Usado pelo Catálogo no card e no detalhe do produto (acoplamento entre squads, visível no import).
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
          {cartErrorMessage(mutation.error)}
        </span>
      )}
    </div>
  )
}
