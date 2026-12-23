import { describe, expect, it } from 'vitest'
import { calculateCartTotals, calculateLineTotal } from './totals'
import type { CartProduct } from './types'

const product = (id: string, priceInCents: number): CartProduct => ({ id, name: id, priceInCents, imageUrl: '' })

describe('totais do carrinho', () => {
  it('carrinho vazio tem zero itens e subtotal zero', () => {
    expect(calculateCartTotals([])).toEqual({ itemCount: 0, subtotalInCents: 0 })
  })

  it('soma quantidades e subtotal considerando a quantidade de cada item', () => {
    const items = [
      { product: product('a', 1000), quantity: 2 },
      { product: product('b', 250), quantity: 3 },
    ]
    expect(calculateCartTotals(items)).toEqual({ itemCount: 5, subtotalInCents: 2750 })
  })

  it('calcula o total da linha', () => {
    expect(calculateLineTotal({ product: product('a', 1000), quantity: 3 })).toBe(3000)
  })
})
