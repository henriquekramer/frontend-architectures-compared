import type { Cart } from '@/domain/cart/cart'
import type { Product } from '@/domain/catalog/product'

const product = (id: string, name: string, priceInCents: number, categoryId: string): Product => ({
  id,
  name,
  description: '',
  priceInCents,
  imageUrl: '',
  categoryId,
})

/** Os mesmos preços e categorias do seed do backend falso (mocks/seed.ts). */
export const products = {
  architectureBook: product('p-01', 'Livro de arquitetura de software', 8990, 'livros'),
  reactBook: product('p-02', 'Livro de React moderno', 7450, 'livros'),
  typescriptBook: product('p-03', 'Livro de TypeScript avançado', 6900, 'livros'),
  testingBook: product('p-04', 'Livro de testes automatizados', 5990, 'livros'),
  keyboard: product('p-06', 'Teclado mecânico', 45900, 'eletronicos'),
  mug: product('p-09', 'Caneca térmica', 7990, 'casa'),
  lamp: product('p-10', 'Luminária de mesa', 12990, 'casa'),
} satisfies Record<string, Product>

export const cartWith = (...lines: [Product, number][]): Cart => ({
  items: lines.map(([item, quantity]) => ({ product: item, quantity })),
})
