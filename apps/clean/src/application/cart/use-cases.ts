import type { Cart } from '@/domain/cart/cart'

export type CartUseCases = {
  getCart: () => Promise<Cart>
  addToCart: (productId: string, quantity?: number) => Promise<Cart>
  changeQuantity: (productId: string, quantity: number) => Promise<Cart>
  removeFromCart: (productId: string) => Promise<Cart>
}
