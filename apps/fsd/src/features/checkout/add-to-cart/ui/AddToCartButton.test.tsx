import { renderWithAppContext } from '@test/render-with-app-context'
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { cartQueries } from '@/entities/cart'
import { AddToCartButton } from './AddToCartButton'

describe('AddToCartButton', () => {
  it('adiciona o produto e grava o carrinho retornado no cache', async () => {
    const { user, queryClient } = renderWithAppContext(<AddToCartButton productId="p-01" />)

    await user.click(screen.getByRole('button', { name: 'Adicionar ao carrinho' }))

    expect(await screen.findByText('Adicionado!')).toBeInTheDocument()
    const cart = queryClient.getQueryData(cartQueries.detail().queryKey)
    expect(cart?.items).toEqual([
      expect.objectContaining({ quantity: 1, product: expect.objectContaining({ id: 'p-01' }) }),
    ])
  })

  it('mostra o erro da API quando o produto não existe', async () => {
    const { user } = renderWithAppContext(<AddToCartButton productId="nao-existe" />)

    await user.click(screen.getByRole('button', { name: 'Adicionar ao carrinho' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Produto não encontrado')
  })
})
