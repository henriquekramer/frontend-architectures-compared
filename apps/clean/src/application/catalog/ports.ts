import type { Category, Product, ProductFilter } from '@/domain/catalog/product'

export interface ProductRepository {
  list(filter: ProductFilter): Promise<Product[]>
  /** null quando o produto não existe. */
  findById(id: string): Promise<Product | null>
  listCategories(): Promise<Category[]>
}
