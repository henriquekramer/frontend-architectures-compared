import type { Cart } from '@/domain/cart/cart'
import { toProduct } from '@/infrastructure/catalog/product.mapper'
import type { CartDto } from './cart.dto'

export function toCart(dto: CartDto): Cart {
  return {
    items: dto.items.map(({ product, quantity }) => ({ product: toProduct(product), quantity })),
  }
}
