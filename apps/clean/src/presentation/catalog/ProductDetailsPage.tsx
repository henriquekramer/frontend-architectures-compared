import { Link, useParams } from 'react-router'
import { genericErrorMessage } from '@/presentation/app/error-messages'
import { paths } from '@/presentation/app/paths'
import { AddToCartButton } from '@/presentation/cart/AddToCartButton'
import { EmptyState, ErrorState, Spinner } from '@/presentation/ui'
import { FreeShippingHint } from './FreeShippingHint'
import styles from './ProductDetailsPage.module.css'
import { ProductPrice } from './ProductPrice'
import { PromotionBadge } from './PromotionBadge'
import { useProduct } from './queries'

export function ProductDetailsPage() {
  const { id = '' } = useParams()
  return (
    <>
      <Link to={paths.catalog()}>← Voltar ao catálogo</Link>
      <ProductDetails productId={id} />
    </>
  )
}

function ProductDetails({ productId }: { productId: string }) {
  const product = useProduct(productId)

  if (product.isPending) return <Spinner label="Carregando produto" />
  if (product.isError) {
    return <ErrorState message={genericErrorMessage(product.error)} onRetry={() => void product.refetch()} />
  }
  if (!product.data) {
    return (
      <EmptyState
        title="Produto não encontrado"
        description="Ele pode ter sido removido do catálogo."
        action={<Link to={paths.catalog()}>Voltar ao catálogo</Link>}
      />
    )
  }

  const { data } = product
  return (
    <article className={styles.info} aria-label={data.name}>
      <img src={data.imageUrl} alt="" className={styles.image} />
      <div className={styles.details}>
        <h1 className={styles.name}>{data.name}</h1>
        <PromotionBadge product={data} />
        <p className={styles.description}>{data.description}</p>
        <ProductPrice priceInCents={data.priceInCents} />
        <AddToCartButton productId={data.id} />
        <FreeShippingHint product={data} />
      </div>
    </article>
  )
}
