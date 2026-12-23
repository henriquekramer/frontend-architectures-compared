import { Link } from 'react-router'
import type { Product } from '@/domain/catalog/product'
import { paths } from '@/presentation/app/paths'
// Acoplamento entre squads, explícito no import: o card do Catálogo usa o botão do Checkout.
import { AddToCartButton } from '@/presentation/cart/AddToCartButton'
import styles from './ProductCard.module.css'
import { ProductPrice } from './ProductPrice'
import { PromotionBadge } from './PromotionBadge'

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className={styles.card} aria-label={product.name}>
      <Link to={paths.product(product.id)} className={styles.link}>
        <img src={product.imageUrl} alt="" className={styles.image} />
        <h3 className={styles.name}>{product.name}</h3>
      </Link>
      <PromotionBadge product={product} />
      <ProductPrice priceInCents={product.priceInCents} />
      <div className={styles.actions}>
        <AddToCartButton productId={product.id} />
      </div>
    </article>
  )
}
