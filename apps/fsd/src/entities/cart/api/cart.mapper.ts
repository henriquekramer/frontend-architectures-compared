import { toProduct } from '@/entities/product/@x/cart'
import type { Cart } from '../model/types'
import type { CartDto } from './cart.dto'

export function toCart(dto: CartDto): Cart {
  return {
    items: dto.items.map(({ product, quantity }) => ({ product: toProduct(product), quantity })),
  }
}
