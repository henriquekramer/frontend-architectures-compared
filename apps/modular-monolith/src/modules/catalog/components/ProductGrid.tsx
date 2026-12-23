import { EmptyState, ErrorState, Spinner } from '@/shared/ui'
import { useProductsQuery } from '../api/product.queries'
import type { ProductFilters } from '../model/types'
import { CategoryFilter } from './CategoryFilter'
import { ProductCard } from './ProductCard'
import styles from './ProductGrid.module.css'

export function ProductGrid({ filters }: { filters: ProductFilters }) {
  return (
    <section className={styles.section} aria-labelledby="product-grid-title">
      <header className={styles.toolbar}>
        <h2 id="product-grid-title" className={styles.title}>
          Produtos
        </h2>
        <CategoryFilter />
      </header>
      <ProductGridContent filters={filters} />
    </section>
  )
}

function ProductGridContent({ filters }: { filters: ProductFilters }) {
  const products = useProductsQuery(filters)

  if (products.isPending) return <Spinner label="Carregando produtos" />
  if (products.isError) {
    return <ErrorState message={products.error.message} onRetry={() => void products.refetch()} />
  }
  if (products.data.length === 0) {
    return (
      <EmptyState title="Nenhum produto encontrado" description="Tente outro termo de busca ou outra categoria." />
    )
  }

  return (
    <ul className={styles.grid}>
      {products.data.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  )
}
