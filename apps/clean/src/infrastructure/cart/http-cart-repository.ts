import type { CartRepository } from '@/application/cart/ports'
import type { HttpClient } from '../http/http-client'
import type { CartDto } from './cart.dto'
import { toCart } from './cart.mapper'

const itemPath = (productId: string) => `/cart/items/${encodeURIComponent(productId)}`

export class HttpCartRepository implements CartRepository {
  private readonly http: HttpClient

  constructor(http: HttpClient) {
    this.http = http
  }

  async get() {
    return toCart(await this.http.request<CartDto>('/cart'))
  }

  async addItem(productId: string, quantity: number) {
    return toCart(
      await this.http.request<CartDto>('/cart/items', {
        method: 'POST',
        body: { product_id: productId, quantity },
      }),
    )
  }

  async changeQuantity(productId: string, quantity: number) {
    return toCart(await this.http.request<CartDto>(itemPath(productId), { method: 'PATCH', body: { quantity } }))
  }

  async removeItem(productId: string) {
    return toCart(await this.http.request<CartDto>(itemPath(productId), { method: 'DELETE' }))
  }
}
