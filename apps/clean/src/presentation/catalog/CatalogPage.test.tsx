import { renderWithApp } from '@test/render-with-app'
import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CatalogPage } from './CatalogPage'

describe('CatalogPage', () => {
  it('lista os produtos vindos da API', async () => {
    renderWithApp(<CatalogPage />)

    expect(await screen.findByRole('heading', { name: 'Teclado mecânico' })).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(12)
  })

  it('aplica a busca que está na URL', async () => {
    renderWithApp(<CatalogPage />, { route: '/?q=teclado' })

    expect(await screen.findByRole('heading', { name: 'Teclado mecânico' })).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(1)
    expect(screen.getByText('Resultados para “teclado”')).toBeInTheDocument()
  })

  it('mostra estado vazio quando nada corresponde à busca', async () => {
    renderWithApp(<CatalogPage />, { route: '/?q=xyzxyz' })

    expect(await screen.findByText('Nenhum produto encontrado')).toBeInTheDocument()
  })

  it('livros mostram o selo "Leve 3, pague 2"; outros produtos não', async () => {
    renderWithApp(<CatalogPage />)

    const book = await screen.findByRole('article', { name: 'Livro de React moderno' })
    expect(within(book).getByText('Leve 3, pague 2')).toBeInTheDocument()
    expect(within(screen.getByRole('article', { name: 'Caneca térmica' })).queryByText('Leve 3, pague 2')).toBeNull()
  })
})
