import type { Category, Product } from '@/domain/catalog/product'
import type { CategoryDto, ProductDto } from './product.dto'

export function toProduct(dto: ProductDto): Product {
  return {
    id: dto.id,
    name: dto.name,
    description: dto.description,
    priceInCents: dto.price_in_cents,
    imageUrl: dto.image_url,
    categoryId: dto.category_id,
  }
}

export function toCategory(dto: CategoryDto): Category {
  return { id: dto.id, name: dto.name }
}
