import { toCart, type CartDto } from '@/entities/cart'
import { request } from '@/shared/api'

export async function removeFromCart(productId: string) {
  const dto = await request<CartDto>(`/cart/items/${encodeURIComponent(productId)}`, { method: 'DELETE' })
  return toCart(dto)
}
