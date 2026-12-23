import type { ProductRepository } from './ports'
import type { CatalogUseCases } from './use-cases'

/** Repasse honesto: neste escopo não há regra entre a tela e o repositório. */
export const listProducts =
  ({ productRepository }: { productRepository: ProductRepository }): CatalogUseCases['listProducts'] =>
  (filter) =>
    productRepository.list(filter)
