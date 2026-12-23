import type { ProductRepository } from './ports'
import type { CatalogUseCases } from './use-cases'

export const listCategories =
  ({ productRepository }: { productRepository: ProductRepository }): CatalogUseCases['listCategories'] =>
  () =>
    productRepository.listCategories()
