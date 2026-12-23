import { describe, expect, it } from 'vitest'
import { readCategory, readSearchTerm, withCategory, withSearchTerm } from './search-params'

describe('busca na URL (?q=)', () => {
  it('lê o termo aparando espaços; ausente vira string vazia', () => {
    expect(readSearchTerm(new URLSearchParams('q=%20%20teclado%20'))).toBe('teclado')
    expect(readSearchTerm(new URLSearchParams(''))).toBe('')
  })

  it('grava o termo aparado preservando os outros params', () => {
    const next = withSearchTerm(new URLSearchParams('category=casa&q=velho'), '  caneca ')
    expect(next.toString()).toBe('category=casa&q=caneca')
  })

  it('termo vazio ou só com espaços remove o param', () => {
    const next = withSearchTerm(new URLSearchParams('category=casa&q=velho'), '   ')
    expect(next.toString()).toBe('category=casa')
  })

  it('preserva caracteres especiais e não altera os params originais', () => {
    const original = new URLSearchParams('q=velho')
    const next = withSearchTerm(original, 'café & cia')
    expect(next.get('q')).toBe('café & cia')
    expect(original.get('q')).toBe('velho')
  })
})

describe('filtro de categoria na URL (?category=)', () => {
  it('lê a categoria; ausente vira string vazia', () => {
    expect(readCategory(new URLSearchParams('category=casa'))).toBe('casa')
    expect(readCategory(new URLSearchParams(''))).toBe('')
  })

  it('grava a categoria preservando a busca, e categoria vazia remove o param', () => {
    const params = new URLSearchParams('q=caneca')
    expect(withCategory(params, 'casa').toString()).toBe('q=caneca&category=casa')
    expect(withCategory(new URLSearchParams('q=caneca&category=casa'), '').toString()).toBe('q=caneca')
    expect(params.toString()).toBe('q=caneca')
  })
})
