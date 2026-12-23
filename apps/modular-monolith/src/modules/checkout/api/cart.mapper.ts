import type { Cart, CartProduct } from '../model/types'
import type { CartDto, CartProductDto } from './cart.dto'

export function toCartProduct(dto: CartProductDto): CartProduct {
  return { id: dto.id, name: dto.name, priceInCents: dto.price_in_cents, imageUrl: dto.image_url }
}

export function toCart(dto: CartDto): Cart {
  return {
    items: dto.items.map(({ product, quantity }) => ({ product: toCartProduct(product), quantity })),
  }
}
