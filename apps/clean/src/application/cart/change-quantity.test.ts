import { InMemoryCartRepository } from '@test/fakes/in-memory-cart-repository'
import { cartWith, products } from '@test/fixtures/products'
import { describe, expect, it, vi } from 'vitest'
import { changeQuantity } from './change-quantity'
import { InvalidQuantityError } from './errors'

function setup() {
  const cartRepository = new InMemoryCartRepository([products.mug], cartWith([products.mug, 2]))
  const repositoryChange = vi.spyOn(cartRepository, 'changeQuantity')
  return { change: changeQuantity({ cartRepository }), repositoryChange }
}

describe('changeQuantity', () => {
  it('recusa quantidade menor que 1 sem chamar o repositório', async () => {
    const { change, repositoryChange } = setup()
    await expect(change('p-09', 0)).rejects.toBeInstanceOf(InvalidQuantityError)
    expect(repositoryChange).not.toHaveBeenCalled()
  })

  it('repassa quantidades válidas e devolve o carrinho atualizado', async () => {
    const { change } = setup()
    const cart = await change('p-09', 3)
    expect(cart.items[0]?.quantity).toBe(3)
  })
})
