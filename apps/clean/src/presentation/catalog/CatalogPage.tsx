import { useSearchParams } from 'react-router'
import { toProductFilter } from './filter-params'
import { ProductGrid } from './ProductGrid'

export function CatalogPage() {
  const [params] = useSearchParams()
  const filter = toProductFilter(params)

  return (
    <>
      <h1>Catálogo</h1>
      {filter.query && <p>Resultados para “{filter.query}”</p>}
      <ProductGrid filter={filter} />
    </>
  )
}
