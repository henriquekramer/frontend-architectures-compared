/** Formato cru do backend. Não sai da infraestrutura: o resto do app usa Product. */
export type ProductDto = {
  id: string
  name: string
  description: string
  price_in_cents: number
  image_url: string
  category_id: string
}

export type CategoryDto = {
  id: string
  name: string
}

export type ProductListDto = { items: ProductDto[] }
export type CategoryListDto = { items: CategoryDto[] }
