import { describe, expect, it } from 'vitest'
import { readCategory, readSearchTerm, toProductFilter, withCategory, withSearchTerm } from './filter-params'

describe('busca na URL', () => {
  it('lê o termo aparando espaços; ausente vira string vazia', () => {
    expect(readSearchTerm(new URLSearchParams('q=%20%20teclado%20'))).toBe('teclado')
    expect(readSearchTerm(new URLSearchParams(''))).toBe('')
  })

  it('grava o termo aparado preservando os outros params', () => {
    expect(withSearchTerm(new URLSearchParams('category=casa&q=velho'), '  caneca ').toString()).toBe('category=casa&q=caneca')
  })

  it('termo vazio ou só com espaços remove o param', () => {
    expect(withSearchTerm(new URLSearchParams('category=casa&q=velho'), '   ').toString()).toBe('category=casa')
  })

  it('preserva caracteres especiais e não altera os params originais', () => {
    const original = new URLSearchParams('q=velho')
    expect(withSearchTerm(original, 'café & cia').get('q')).toBe('café & cia')
    expect(original.get('q')).toBe('velho')
  })
})

describe('categoria na URL', () => {
  it('lê e grava a categoria; vazia remove o param', () => {
    expect(readCategory(new URLSearchParams('category=casa'))).toBe('casa')
    expect(withCategory(new URLSearchParams('q=x'), 'livros').toString()).toBe('q=x&category=livros')
    expect(withCategory(new URLSearchParams('q=x&category=livros'), '').toString()).toBe('q=x')
  })
})

describe('toProductFilter', () => {
  it('monta o filtro que o caso de uso recebe, sem campos vazios', () => {
    expect(toProductFilter(new URLSearchParams('q=caneca&category=casa'))).toEqual({ query: 'caneca', categoryId: 'casa' })
    expect(toProductFilter(new URLSearchParams(''))).toEqual({})
  })
})
