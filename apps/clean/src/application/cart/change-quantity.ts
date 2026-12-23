import { isValidQuantity } from '@/domain/cart/cart'
import { InvalidQuantityError } from './errors'
import type { CartRepository } from './ports'
import type { CartUseCases } from './use-cases'

export const changeQuantity =
  ({ cartRepository }: { cartRepository: CartRepository }): CartUseCases['changeQuantity'] =>
  async (productId, quantity) => {
    // A regra é do domínio; o caso de uso só decide não chamar o servidor à toa.
    if (!isValidQuantity(quantity)) throw new InvalidQuantityError(quantity)
    return cartRepository.changeQuantity(productId, quantity)
  }
