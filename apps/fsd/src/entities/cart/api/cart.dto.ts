import type { ProductDto } from '@/entities/product/@x/cart'

export type CartDto = {
  items: { product: ProductDto; quantity: number }[]
}
