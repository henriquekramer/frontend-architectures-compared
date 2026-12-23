import type { CartRepository } from './ports'
import type { CartUseCases } from './use-cases'

export const getCart =
  ({ cartRepository }: { cartRepository: CartRepository }): CartUseCases['getCart'] =>
  () =>
    cartRepository.get()
