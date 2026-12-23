import type { CartRepository } from './ports'
import type { CartUseCases } from './use-cases'

export const addToCart =
  ({ cartRepository }: { cartRepository: CartRepository }): CartUseCases['addToCart'] =>
  (productId, quantity = 1) =>
    cartRepository.addItem(productId, quantity)
