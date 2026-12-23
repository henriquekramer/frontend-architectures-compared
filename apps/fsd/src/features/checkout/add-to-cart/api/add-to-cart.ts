import { toCart, type CartDto } from '@/entities/cart'
import { request } from '@/shared/api'

export async function addToCart(productId: string, quantity = 1) {
  const dto = await request<CartDto>('/cart/items', {
    method: 'POST',
    body: { product_id: productId, quantity },
  })
  return toCart(dto)
}
