export type Product = {
  id: string
  name: string
  description: string
  priceInCents: number
  imageUrl: string
  categoryId: string
}

export type Category = {
  id: string
  name: string
}

/** Filtros do catálogo. String vazia = sem filtro. */
export type ProductFilters = {
  search: string
  category: string
}
