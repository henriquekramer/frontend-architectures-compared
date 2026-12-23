import {
  seedCategories,
  seedCoupons,
  seedProducts,
  seedUsers,
  type CategoryRecord,
  type CouponRecord,
  type ProductRecord,
  type UserRecord,
} from './seed'

type CartLine = { productId: string; quantity: number }

type Database = {
  products: ProductRecord[]
  categories: CategoryRecord[]
  users: UserRecord[]
  cart: CartLine[]
  coupons: CouponRecord[]
}

const createDatabase = (): Database => ({
  products: structuredClone(seedProducts),
  categories: structuredClone(seedCategories),
  users: structuredClone(seedUsers),
  cart: [],
  coupons: structuredClone(seedCoupons),
})

let data = createDatabase()

/** Busca sem diferenciar maiúsculas nem acentos: "MECANICO" encontra "mecânico". */
const normalize = (text: string) =>
  text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()

const TOKEN_PREFIX = 'demo-token.'

export const db = {
  /** Volta ao seed. Os testes chamam antes de cada caso; no navegador, recarregar a página tem o mesmo efeito. */
  reset() {
    data = createDatabase()
  },

  listProducts(filters: { q?: string | null; category?: string | null }) {
    const term = normalize(filters.q ?? '')
    return data.products.filter(
      (product) =>
        (!filters.category || product.category_id === filters.category) &&
        (!term || normalize(`${product.name} ${product.description}`).includes(term)),
    )
  },

  findProduct(id: string) {
    return data.products.find((product) => product.id === id)
  },

  listCategories() {
    return data.categories
  },

  findCoupon(code: string) {
    return data.coupons.find((coupon) => coupon.code === code)
  },

  cartDto() {
    return {
      items: data.cart.flatMap((line) => {
        const product = db.findProduct(line.productId)
        return product ? [{ product, quantity: line.quantity }] : []
      }),
    }
  },

  /** Retorna false se o produto não existe. Soma a quantidade se o produto já está no carrinho. */
  addToCart(productId: string, quantity: number) {
    if (!db.findProduct(productId)) return false
    const line = data.cart.find((item) => item.productId === productId)
    if (line) line.quantity += quantity
    else data.cart.push({ productId, quantity })
    return true
  },

  /** Retorna false se o item não está no carrinho. */
  setCartQuantity(productId: string, quantity: number) {
    const line = data.cart.find((item) => item.productId === productId)
    if (!line) return false
    line.quantity = quantity
    return true
  },

  /** Retorna false se o item não está no carrinho. */
  removeFromCart(productId: string) {
    const before = data.cart.length
    data.cart = data.cart.filter((item) => item.productId !== productId)
    return data.cart.length < before
  },

  findUserByCredentials(email: string, password: string) {
    const normalizedEmail = email.trim().toLowerCase()
    return data.users.find((user) => user.email === normalizedEmail && user.password === password)
  },

  /** Token sem estado: sobrevive a um reload do navegador mesmo com o db em memória. */
  issueToken(userId: string) {
    return `${TOKEN_PREFIX}${userId}`
  },

  findUserByToken(token: string | null) {
    if (!token?.startsWith(TOKEN_PREFIX)) return undefined
    const userId = token.slice(TOKEN_PREFIX.length)
    return data.users.find((user) => user.id === userId)
  },

  toUserDto(user: UserRecord) {
    return { id: user.id, name: user.name, email: user.email }
  },
}
