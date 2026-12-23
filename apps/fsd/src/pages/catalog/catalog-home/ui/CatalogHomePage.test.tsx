import { renderWithAppContext } from '@test/render-with-app-context'
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CatalogHomePage } from './CatalogHomePage'

describe('CatalogHomePage', () => {
  it('lista os produtos vindos da API', async () => {
    renderWithAppContext(<CatalogHomePage />)

    expect(await screen.findByRole('heading', { name: 'Teclado mecânico' })).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(12)
  })

  it('aplica a busca que está na URL', async () => {
    renderWithAppContext(<CatalogHomePage />, { route: '/?q=teclado' })

    expect(await screen.findByRole('heading', { name: 'Teclado mecânico' })).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(1)
    expect(screen.getByText('Resultados para “teclado”')).toBeInTheDocument()
  })

  it('mostra estado vazio quando nada corresponde à busca', async () => {
    renderWithAppContext(<CatalogHomePage />, { route: '/?q=xyzxyz' })

    expect(await screen.findByText('Nenhum produto encontrado')).toBeInTheDocument()
  })
})
