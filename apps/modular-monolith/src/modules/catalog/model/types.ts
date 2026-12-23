/** O produto do ponto de vista do catálogo: tudo o que a vitrine e o detalhe mostram. */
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
