import { getProduct } from '@/application/catalog/get-product'
import { listCategories } from '@/application/catalog/list-categories'
import { listProducts } from '@/application/catalog/list-products'
import type { CatalogUseCases } from '@/application/catalog/use-cases'
import { HttpProductRepository } from '@/infrastructure/catalog/http-product-repository'
import type { HttpClient } from '@/infrastructure/http/http-client'

/** Squad Catálogo: liga os casos de uso do catálogo aos seus adapters. */
export function composeCatalog({ http }: { http: HttpClient }): CatalogUseCases {
  const productRepository = new HttpProductRepository(http)
  return {
    listProducts: listProducts({ productRepository }),
    getProduct: getProduct({ productRepository }),
    listCategories: listCategories({ productRepository }),
  }
}
