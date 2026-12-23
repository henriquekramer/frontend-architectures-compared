import { useSearchParams } from 'react-router'
import { readCategory } from '@/features/catalog/filter-products'
import { readSearchTerm } from '@/features/catalog/search-products'
import { ProductGrid } from '@/widgets/catalog/product-grid'

export function CatalogHomePage() {
  const [params] = useSearchParams()
  const filters = { search: readSearchTerm(params), category: readCategory(params) }

  return (
    <>
      <h1>Catálogo</h1>
      {filters.search && <p>Resultados para “{filters.search}”</p>}
      <ProductGrid filters={filters} />
    </>
  )
}
