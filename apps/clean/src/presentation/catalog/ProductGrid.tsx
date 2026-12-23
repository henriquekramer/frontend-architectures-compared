import type { ProductFilter } from '@/domain/catalog/product'
import { genericErrorMessage } from '@/presentation/app/error-messages'
import { EmptyState, ErrorState, Spinner } from '@/presentation/ui'
import { CategoryFilter } from './CategoryFilter'
import { ProductCard } from './ProductCard'
import styles from './ProductGrid.module.css'
import { useProducts } from './queries'

export function ProductGrid({ filter }: { filter: ProductFilter }) {
  return (
    <section className={styles.section} aria-labelledby="product-grid-title">
      <header className={styles.toolbar}>
        <h2 id="product-grid-title" className={styles.title}>
          Produtos
        </h2>
        <CategoryFilter />
      </header>
      <ProductGridContent filter={filter} />
    </section>
  )
}

function ProductGridContent({ filter }: { filter: ProductFilter }) {
  const products = useProducts(filter)

  if (products.isPending) return <Spinner label="Carregando produtos" />
  if (products.isError) {
    return <ErrorState message={genericErrorMessage(products.error)} onRetry={() => void products.refetch()} />
  }
  if (products.data.length === 0) {
    return <EmptyState title="Nenhum produto encontrado" description="Tente outro termo de busca ou outra categoria." />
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
