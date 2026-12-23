import { renderWithApp } from '@test/render-with-app'
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ProductDetailsPage } from './ProductDetailsPage'

const renderAt = (id: string) => renderWithApp(<ProductDetailsPage />, { route: `/produto/${id}`, path: '/produto/:id' })

describe('ProductDetailsPage', () => {
  it('mostra o produto, o parcelamento e a ação de adicionar ao carrinho', async () => {
    renderAt('p-06')

    expect(await screen.findByRole('heading', { name: 'Teclado mecânico', level: 1 })).toBeInTheDocument()
    expect(screen.getByText(/ou 9x de R\$\s51,00 sem juros/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Adicionar ao carrinho' })).toBeInTheDocument()
  })

  it('produto inexistente mostra "Produto não encontrado", e não um erro genérico', async () => {
    renderAt('nao-existe')

    expect(await screen.findByText('Produto não encontrado')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('dica de frete: com o carrinho vazio, o teclado deixa o frete grátis', async () => {
    renderAt('p-06')

    expect(await screen.findByText('Adicionando este produto, seu frete fica grátis')).toBeInTheDocument()
  })

  it('dica de frete: a caneca sozinha ainda não chega ao frete grátis', async () => {
    renderAt('p-09')

    expect(await screen.findByText(/Faltam R\$\s120,10 para o frete grátis/)).toBeInTheDocument()
  })

  it('depois de adicionar, a dica passa a considerar o carrinho atualizado', async () => {
    const { user } = renderAt('p-06')

    await user.click(await screen.findByRole('button', { name: 'Adicionar ao carrinho' }))

    expect(await screen.findByText('Seu carrinho já tem frete grátis')).toBeInTheDocument()
  })
})
