/**
 * O "produto" do ponto de vista do carrinho: só o que o carrinho mostra e calcula.
 * Não é o Product do catálogo, e é de propósito (docs/adr/0002-cada-contexto-com-seu-modelo.md).
 */
export type CartProduct = {
  id: string
  name: string
  priceInCents: number
  imageUrl: string
}

export type CartItem = {
  product: CartProduct
  quantity: number
}

export type Cart = {
  items: CartItem[]
}
