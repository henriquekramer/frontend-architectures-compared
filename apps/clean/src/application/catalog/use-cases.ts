import type { Category, Product, ProductFilter } from '@/domain/catalog/product'

/** Porta de entrada do catálogo: é o que a presentation pode pedir. */
export type CatalogUseCases = {
  listProducts: (filter: ProductFilter) => Promise<Product[]>
  getProduct: (id: string) => Promise<Product | null>
  listCategories: () => Promise<Category[]>
}
