import { Link } from 'react-router'
import { ProductPrice, useProductQuery } from '@/entities/product'
import { AddToCartButton } from '@/features/checkout/add-to-cart'
import { isApiError } from '@/shared/api'
import { paths } from '@/shared/routes'
import { EmptyState, ErrorState, Spinner } from '@/shared/ui'
import styles from './ProductInfo.module.css'

export function ProductInfo({ productId }: { productId: string }) {
  const product = useProductQuery(productId)

  if (product.isPending) return <Spinner label="Carregando produto" />

  if (product.isError) {
    if (isApiError(product.error) && product.error.status === 404) {
      return (
        <EmptyState
          title="Produto não encontrado"
          description="Ele pode ter sido removido do catálogo."
          action={<Link to={paths.catalog()}>Voltar ao catálogo</Link>}
        />
      )
    }
    return <ErrorState message={product.error.message} onRetry={() => void product.refetch()} />
  }

  const { data } = product
  return (
    <article className={styles.info} aria-label={data.name}>
      <img src={data.imageUrl} alt="" className={styles.image} />
      <div className={styles.details}>
        <h1 className={styles.name}>{data.name}</h1>
        <p className={styles.description}>{data.description}</p>
        <ProductPrice priceInCents={data.priceInCents} />
        {/* Composição entre squads: widget do Catálogo usando feature do Checkout pela API pública. */}
        <AddToCartButton productId={data.id} />
      </div>
    </article>
  )
}
