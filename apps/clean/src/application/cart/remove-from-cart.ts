import type { CartRepository } from './ports'
import type { CartUseCases } from './use-cases'

export const removeFromCart =
  ({ cartRepository }: { cartRepository: CartRepository }): CartUseCases['removeFromCart'] =>
  (productId) =>
    cartRepository.removeItem(productId)
