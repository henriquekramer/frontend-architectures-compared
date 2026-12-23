import { db } from '@mocks/db'
import { renderWithAppContext } from '@test/render-with-app-context'
import { screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { cartQueries } from '../api/cart.queries'
import { CartQuantityControl } from './CartQuantityControl'

describe('CartQuantityControl', () => {
  it('não permite diminuir abaixo de 1', () => {
    renderWithAppContext(<CartQuantityControl productId="p-01" quantity={1} />)

    expect(screen.getByRole('button', { name: 'Diminuir quantidade' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Aumentar quantidade' })).toBeEnabled()
  })

  it('diminui a quantidade e grava o carrinho retornado no cache', async () => {
    db.addToCart('p-01', 2)
    const { user, queryClient } = renderWithAppContext(<CartQuantityControl productId="p-01" quantity={2} />)

    await user.click(screen.getByRole('button', { name: 'Diminuir quantidade' }))

    await waitFor(() => {
      const cart = queryClient.getQueryData(cartQueries.detail().queryKey)
      expect(cart?.items[0]?.quantity).toBe(1)
    })
  })
})
