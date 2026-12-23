import { queryOptions, useQuery } from '@tanstack/react-query'
import { request } from '@/shared/api'
import type { ProductFilters } from '../model/types'
import type { CategoryListDto, ProductDto, ProductListDto } from './product.dto'
import { toCategory, toProduct } from './product.mapper'

/** Query keys e fetchers do catálogo. Privados do módulo: nenhum outro módulo lê ou invalida este cache. */
export const productQueries = {
  all: () => ['products'] as const,

  list: (filters: ProductFilters) =>
    queryOptions({
      queryKey: [...productQueries.all(), 'list', filters] as const,
      queryFn: async () => {
        const data = await request<ProductListDto>('/products', {
          query: { q: filters.search || undefined, category: filters.category || undefined },
        })
        return data.items.map(toProduct)
      },
    }),

  detail: (id: string) =>
    queryOptions({
      queryKey: [...productQueries.all(), 'detail', id] as const,
      queryFn: async () => toProduct(await request<ProductDto>(`/products/${encodeURIComponent(id)}`)),
    }),

  categories: () =>
    queryOptions({
      queryKey: ['categories'] as const,
      queryFn: async () => (await request<CategoryListDto>('/categories')).items.map(toCategory),
      staleTime: Infinity,
    }),
}

export const useProductsQuery = (filters: ProductFilters) => useQuery(productQueries.list(filters))
export const useProductQuery = (id: string) => useQuery(productQueries.detail(id))
export const useCategoriesQuery = () => useQuery(productQueries.categories())
