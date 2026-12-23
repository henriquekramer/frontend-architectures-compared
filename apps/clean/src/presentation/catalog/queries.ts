import { useQuery } from '@tanstack/react-query'
import type { ProductFilter } from '@/domain/catalog/product'
import { useUseCases } from '@/presentation/app/use-cases-context'

export const catalogKeys = {
  all: () => ['catalog'] as const,
  products: (filter: ProductFilter) => [...catalogKeys.all(), 'products', filter] as const,
  product: (id: string) => [...catalogKeys.all(), 'product', id] as const,
  categories: () => [...catalogKeys.all(), 'categories'] as const,
}

export function useProducts(filter: ProductFilter) {
  const { catalog } = useUseCases()
  return useQuery({ queryKey: catalogKeys.products(filter), queryFn: () => catalog.listProducts(filter) })
}

/** `data` null = produto não existe (o adapter traduziu o 404). */
export function useProduct(id: string) {
  const { catalog } = useUseCases()
  return useQuery({ queryKey: catalogKeys.product(id), queryFn: () => catalog.getProduct(id) })
}

export function useCategories() {
  const { catalog } = useUseCases()
  return useQuery({ queryKey: catalogKeys.categories(), queryFn: () => catalog.listCategories(), staleTime: Infinity })
}
