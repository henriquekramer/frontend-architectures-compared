import type { Cents } from '@/domain/shared/money'

export type Product = {
  id: string
  name: string
  description: string
  priceInCents: Cents
  imageUrl: string
  categoryId: string
}

export type Category = {
  id: string
  name: string
}

/** Filtros do catálogo. Campo ausente = sem filtro. */
export type ProductFilter = {
  query?: string
  categoryId?: string
}
