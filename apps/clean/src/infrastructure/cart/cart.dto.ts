import type { ProductDto } from '@/infrastructure/catalog/product.dto'

export type CartDto = {
  items: { product: ProductDto; quantity: number }[]
}
