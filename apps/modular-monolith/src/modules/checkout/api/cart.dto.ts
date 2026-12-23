/**
 * Formato cru do backend. O backend manda o produto completo dentro de cada item,
 * mas o checkout declara só os campos que usa, sem depender do DTO do catálogo.
 */
export type CartProductDto = {
  id: string
  name: string
  price_in_cents: number
  image_url: string
}

export type CartDto = {
  items: { product: CartProductDto; quantity: number }[]
}
