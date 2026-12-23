import type { CartRepository } from '@/application/cart/ports'
import { RequestFailedError } from '@/application/shared/errors'
import type { Cart } from '@/domain/cart/cart'
import type { Product } from '@/domain/catalog/product'

export class InMemoryCartRepository implements CartRepository {
  private cart: Cart
  private readonly catalog: Product[]

  constructor(catalog: Product[], initial: Cart = { items: [] }) {
    this.catalog = catalog
    this.cart = structuredClone(initial)
  }

  async get() {
    return this.cart
  }

  async addItem(productId: string, quantity: number) {
    const product = this.catalog.find((item) => item.id === productId)
    if (!product) throw new RequestFailedError(`Produto inexistente: ${productId}`)
    const exists = this.cart.items.some((item) => item.product.id === productId)
    this.cart = {
      items: exists
        ? this.cart.items.map((item) =>
            item.product.id === productId ? { ...item, quantity: item.quantity + quantity } : item,
          )
        : [...this.cart.items, { product, quantity }],
    }
    return this.cart
  }

  async changeQuantity(productId: string, quantity: number) {
    this.cart = {
      items: this.cart.items.map((item) => (item.product.id === productId ? { ...item, quantity } : item)),
    }
    return this.cart
  }

  async removeItem(productId: string) {
    this.cart = { items: this.cart.items.filter((item) => item.product.id !== productId) }
    return this.cart
  }
}
