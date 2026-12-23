import { renderWithAppContext } from '@test/render-with-app-context'
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ProductInfo } from './ProductInfo'

describe('ProductInfo', () => {
  it('mostra o produto com a ação de adicionar ao carrinho', async () => {
    renderWithAppContext(<ProductInfo productId="p-06" />)

    expect(await screen.findByRole('heading', { name: 'Teclado mecânico' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Adicionar ao carrinho' })).toBeInTheDocument()
  })

  it('mostra "Produto não encontrado" para um id inexistente, e não um erro genérico', async () => {
    renderWithAppContext(<ProductInfo productId="nao-existe" />)

    expect(await screen.findByText('Produto não encontrado')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
