import type { ProductRepository } from '@/application/catalog/ports'
import type { Category, Product, ProductFilter } from '@/domain/catalog/product'

export class InMemoryProductRepository implements ProductRepository {
  private readonly products: Product[]
  private readonly categories: Category[]

  constructor(products: Product[], categories: Category[] = []) {
    this.products = products
    this.categories = categories
  }

  async list(filter: ProductFilter) {
    const query = filter.query?.toLowerCase()
    return this.products.filter(
      (product) =>
        (!filter.categoryId || product.categoryId === filter.categoryId) &&
        (!query || product.name.toLowerCase().includes(query)),
    )
  }

  async findById(id: string) {
    return this.products.find((product) => product.id === id) ?? null
  }

  async listCategories() {
    return this.categories
  }
}
