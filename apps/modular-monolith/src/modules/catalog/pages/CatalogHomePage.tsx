import { useSearchParams } from 'react-router'
import { ProductGrid } from '../components/ProductGrid'
import { readCategory, readSearchTerm } from '../model/search-params'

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
