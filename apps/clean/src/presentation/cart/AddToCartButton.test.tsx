import { db } from '@mocks/db'
import { server } from '@mocks/node'
import { renderWithApp } from '@test/render-with-app'
import { screen, waitFor } from '@testing-library/react'
import { delay, http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import type { Cart } from '@/domain/cart/cart'
import { AddToCartButton } from './AddToCartButton'
import { CartBadge } from './CartBadge'
import { cartKeys } from './queries'

describe('AddToCartButton', () => {
  it('adiciona o produto e grava o carrinho retornado no cache', async () => {
    const { user, queryClient } = renderWithApp(<AddToCartButton productId="p-01" />)

    await user.click(screen.getByRole('button', { name: 'Adicionar ao carrinho' }))

    expect(await screen.findByText('Adicionado!')).toBeInTheDocument()
    expect(queryClient.getQueryData<Cart>(cartKeys.detail())?.items).toEqual([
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
    const { user, queryClient } = renderWithApp(<AddToCartButton productId="p-01" />)

    await user.click(screen.getByRole('button', { name: 'Adicionar ao carrinho' }))
    await user.click(await screen.findByRole('button', { name: 'Adicionando…' }))

    await waitFor(() => {
      expect(queryClient.getQueryData<Cart>(cartKeys.detail())?.items[0]?.quantity).toBe(2)
    })
  })

  it('respostas fora de ordem não sobrescrevem o carrinho com uma versão velha (mutations em fila)', async () => {
    // O servidor aplica cada pedido na hora, mas o primeiro demora mais para responder que o segundo.
    // Em paralelo, a resposta do primeiro (quantidade 1) chegaria por último e ficaria no cache.
    let calls = 0
    server.use(
      http.post('/api/cart/items', async ({ request }) => {
        const body = (await request.json()) as { product_id: string; quantity?: number }
        db.addToCart(body.product_id, body.quantity ?? 1)
        const snapshot = db.cartDto()
        calls += 1
        await delay(calls === 1 ? 120 : 10)
        return HttpResponse.json(snapshot)
      }),
    )
    const { user, queryClient } = renderWithApp(<AddToCartButton productId="p-01" />)

    await user.click(screen.getByRole('button', { name: 'Adicionar ao carrinho' }))
    await user.click(await screen.findByRole('button', { name: 'Adicionando…' }))
    await new Promise((resolve) => setTimeout(resolve, 300))

    expect(queryClient.getQueryData<Cart>(cartKeys.detail())?.items[0]?.quantity).toBe(2)
  })

  it('um GET do carrinho em andamento não apaga o item que acabou de ser adicionado', async () => {
    // O GET tira a foto do carrinho ainda vazio e só responde depois da mutation.
    server.use(
      http.get('/api/cart', async () => {
        const snapshot = db.cartDto()
        await delay(150)
        return HttpResponse.json(snapshot)
      }),
    )
    const { user, queryClient } = renderWithApp(
      <>
        <CartBadge />
        <AddToCartButton productId="p-01" />
      </>,
    )

    await user.click(screen.getByRole('button', { name: 'Adicionar ao carrinho' }))
    expect(await screen.findByText('Adicionado!')).toBeInTheDocument()
    await new Promise((resolve) => setTimeout(resolve, 300))

    expect(queryClient.getQueryData<Cart>(cartKeys.detail())?.items).toHaveLength(1)
    expect(screen.getByRole('link', { name: 'Carrinho com 1 item' })).toBeInTheDocument()
  })

  it('mostra uma mensagem da presentation quando a operação falha', async () => {
    const { user } = renderWithApp(<AddToCartButton productId="nao-existe" />)

    await user.click(screen.getByRole('button', { name: 'Adicionar ao carrinho' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível concluir a operação.')
  })
})
