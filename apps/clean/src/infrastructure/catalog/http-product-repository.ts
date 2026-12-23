import type { ProductRepository } from '@/application/catalog/ports'
import type { ProductFilter } from '@/domain/catalog/product'
import type { HttpClient } from '../http/http-client'
import { isHttpStatus } from '../http/http-status-error'
import type { CategoryListDto, ProductDto, ProductListDto } from './product.dto'
import { toCategory, toProduct } from './product.mapper'

export class HttpProductRepository implements ProductRepository {
  private readonly http: HttpClient

  constructor(http: HttpClient) {
    this.http = http
  }

  async list(filter: ProductFilter) {
    const data = await this.http.request<ProductListDto>('/products', {
      query: { q: filter.query, category: filter.categoryId },
    })
    return data.items.map(toProduct)
  }

  async findById(id: string) {
    try {
      return toProduct(await this.http.request<ProductDto>(`/products/${encodeURIComponent(id)}`))
    } catch (error) {
      if (isHttpStatus(error, 404)) return null
      throw error
    }
  }

  async listCategories() {
    const data = await this.http.request<CategoryListDto>('/categories')
    return data.items.map(toCategory)
  }
}
