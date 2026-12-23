import type { ProductRepository } from './ports'
import type { CatalogUseCases } from './use-cases'

export const getProduct =
  ({ productRepository }: { productRepository: ProductRepository }): CatalogUseCases['getProduct'] =>
  (id) =>
    productRepository.findById(id)
