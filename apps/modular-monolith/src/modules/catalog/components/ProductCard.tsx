import { Link } from 'react-router'
import { AddToCartButton } from '@/modules/checkout'
import { paths } from '@/shared/routes'
import type { Product } from '../model/types'
import styles from './ProductCard.module.css'
import { ProductPrice } from './ProductPrice'

/**
 * O botão vem do módulo checkout, pela API pública. É a única aresta entre módulos
 * de domínio (catalog → checkout), declarada em eslint.config.js (docs/adr/0003).
 */
export function ProductCard({ product }: { product: Product }) {
  return (
    <article className={styles.card} aria-label={product.name}>
      <Link to={paths.product(product.id)} className={styles.link}>
        <img src={product.imageUrl} alt="" className={styles.image} />
        <h3 className={styles.name}>{product.name}</h3>
      </Link>
      <ProductPrice priceInCents={product.priceInCents} />
      <div className={styles.actions}>
        <AddToCartButton productId={product.id} />
      </div>
    </article>
  )
}
