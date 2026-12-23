import { toCart, type CartDto } from '@/entities/cart'
import { request } from '@/shared/api'

export async function changeCartQuantity(productId: string, quantity: number) {
  const dto = await request<CartDto>(`/cart/items/${encodeURIComponent(productId)}`, {
    method: 'PATCH',
    body: { quantity },
  })
  return toCart(dto)
}
