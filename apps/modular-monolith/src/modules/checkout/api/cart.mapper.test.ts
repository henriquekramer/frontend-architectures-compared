import { describe, expect, it } from 'vitest'
import { toCart } from './cart.mapper'

describe('cart mapper', () => {
  it('converte o DTO snake_case no modelo do carrinho', () => {
    const cart = toCart({
      items: [
        {
          product: { id: 'p-06', name: 'Teclado mecânico', price_in_cents: 45900, image_url: 'data:x' },
          quantity: 2,
        },
      ],
    })

    expect(cart).toEqual({
      items: [
        { product: { id: 'p-06', name: 'Teclado mecânico', priceInCents: 45900, imageUrl: 'data:x' }, quantity: 2 },
      ],
    })
  })

  it('descarta os campos do produto que o carrinho não usa', () => {
    // O backend manda o produto completo; o carrinho fica só com o que é dele.
    const fromBackend = {
      items: [
        {
          product: {
            id: 'p-01',
            name: 'Livro',
            description: 'Descrição',
            price_in_cents: 8990,
            image_url: 'data:x',
            category_id: 'livros',
          },
          quantity: 1,
        },
      ],
    }

    expect(Object.keys(toCart(fromBackend).items[0]?.product ?? {})).toEqual(['id', 'name', 'priceInCents', 'imageUrl'])
  })

  it('carrinho vazio vira lista vazia', () => {
    expect(toCart({ items: [] })).toEqual({ items: [] })
  })
})
