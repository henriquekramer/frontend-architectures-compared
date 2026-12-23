import { cartWith, products } from '@test/fixtures/products'
import { describe, expect, it } from 'vitest'
import { isValidQuantity } from './cart'
import { calculateCartTotals, calculateLineTotal } from './totals'

describe('totais do carrinho', () => {
  it('carrinho vazio tem zero itens e soma zero', () => {
    expect(calculateCartTotals([])).toEqual({ itemCount: 0, itemsTotalInCents: 0 })
  })

  it('soma quantidades e valores considerando a quantidade de cada item', () => {
    const { items } = cartWith([products.mug, 2], [products.testingBook, 3])
    expect(calculateCartTotals(items)).toEqual({ itemCount: 5, itemsTotalInCents: 2 * 7990 + 3 * 5990 })
  })

  it('calcula o total da linha', () => {
    expect(calculateLineTotal({ product: products.mug, quantity: 3 })).toBe(23970)
  })
})

describe('isValidQuantity', () => {
  it('aceita inteiros a partir de 1', () => {
    expect(isValidQuantity(1)).toBe(true)
    expect(isValidQuantity(12)).toBe(true)
  })

  it('recusa zero, negativos e frações', () => {
    expect(isValidQuantity(0)).toBe(false)
    expect(isValidQuantity(-1)).toBe(false)
    expect(isValidQuantity(1.5)).toBe(false)
  })
})
