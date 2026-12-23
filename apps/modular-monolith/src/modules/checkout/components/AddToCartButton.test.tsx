import { db } from '@mocks/db'
import { server } from '@mocks/node'
import { renderWithAppContext } from '@test/render-with-app-context'
import { screen, waitFor } from '@testing-library/react'
import { delay, http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { cartQueries } from '../api/cart.queries'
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

  it('não perde um segundo clique feito enquanto o primeiro ainda está em andamento', async () => {
    // Resposta lenta: o segundo clique acontece antes de o primeiro terminar.
    server.use(
      http.post('/api/cart/items', async ({ request }) => {
        await delay(50)
        const body = (await request.json()) as { product_id: string; quantity?: number }
        db.addToCart(body.product_id, body.quantity ?? 1)
        return HttpResponse.json(db.cartDto())
      }),
    )
    const { user, queryClient } = renderWithAppContext(<AddToCartButton productId="p-01" />)

    await user.click(screen.getByRole('button', { name: 'Adicionar ao carrinho' }))
    await user.click(await screen.findByRole('button', { name: 'Adicionando…' }))

    await waitFor(() => {
      const cart = queryClient.getQueryData(cartQueries.detail().queryKey)
      expect(cart?.items[0]?.quantity).toBe(2)
    })
  })

  it('mostra o erro da API quando o produto não existe', async () => {
    const { user } = renderWithAppContext(<AddToCartButton productId="nao-existe" />)

    await user.click(screen.getByRole('button', { name: 'Adicionar ao carrinho' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Produto não encontrado')
  })
})
