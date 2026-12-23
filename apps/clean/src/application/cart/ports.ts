import type { Cart } from '@/domain/cart/cart'

/** Toda operação devolve o carrinho inteiro, já atualizado: o servidor é a fonte da verdade. */
export interface CartRepository {
  get(): Promise<Cart>
  addItem(productId: string, quantity: number): Promise<Cart>
  changeQuantity(productId: string, quantity: number): Promise<Cart>
  removeItem(productId: string): Promise<Cart>
}
