import { describe, expect, it } from 'vitest'
import { formatCurrency } from './format-currency'

// O Intl usa espaço não separável entre "R$" e o número; normalizamos para comparar.
const normalize = (text: string) => text.replace(/\s/g, ' ')

describe('formatCurrency', () => {
  it('converte centavos para reais no formato brasileiro', () => {
    expect(normalize(formatCurrency(123456))).toBe('R$ 1.234,56')
  })

  it('formata zero e valores menores que um real', () => {
    expect(normalize(formatCurrency(0))).toBe('R$ 0,00')
    expect(normalize(formatCurrency(5))).toBe('R$ 0,05')
  })
})
