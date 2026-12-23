import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { paths } from '@/shared/routes'
import type { Product } from '../model/types'
import styles from './ProductCard.module.css'
import { ProductPrice } from './ProductPrice'

type ProductCardProps = {
  product: Product
  /**
   * Slot para ações. A entidade não conhece o carrinho: quem compõe (um widget)
   * injeta, por exemplo, o AddToCartButton da feature de checkout.
   */
  actions?: ReactNode
}

export function ProductCard({ product, actions }: ProductCardProps) {
  return (
    <article className={styles.card} aria-label={product.name}>
      <Link to={paths.product(product.id)} className={styles.link}>
        <img src={product.imageUrl} alt="" className={styles.image} />
        <h3 className={styles.name}>{product.name}</h3>
      </Link>
      <ProductPrice priceInCents={product.priceInCents} />
      {actions && <div className={styles.actions}>{actions}</div>}
    </article>
  )
}
