import { describe, expect, it } from 'vitest'
import type { ProductDto } from './product.dto'
import { toCategory, toProduct } from './product.mapper'

describe('product mapper', () => {
  it('converte o DTO snake_case do backend no modelo de domínio', () => {
    const dto: ProductDto = {
      id: 'p-01',
      name: 'Livro',
      description: 'Descrição',
      price_in_cents: 8990,
      image_url: 'data:image/svg+xml;utf8,x',
      category_id: 'livros',
    }

    expect(toProduct(dto)).toEqual({
      id: 'p-01',
      name: 'Livro',
      description: 'Descrição',
      priceInCents: 8990,
      imageUrl: 'data:image/svg+xml;utf8,x',
      categoryId: 'livros',
    })
  })

  it('converte categoria', () => {
    expect(toCategory({ id: 'casa', name: 'Casa' })).toEqual({ id: 'casa', name: 'Casa' })
  })
})
