import { InvalidCredentialsError } from '@/application/account/errors'
import { CouponExpiredError } from '@/application/pricing/errors'
import { UnauthorizedError } from '@/application/shared/errors'
import { demoCredentials, demoSession } from '@test/fakes/in-memory-auth-gateway'
import { fixedClock } from '@test/fakes/fixed-clock'
import { InMemorySessionStorage } from '@test/fakes/in-memory-session-storage'
import { describe, expect, it } from 'vitest'
import { compose } from './compose'

// Integração: a composition root real sobre o backend falso (MSW), com sessão e relógio substituídos.
function setup(now?: number) {
  const sessionStorage = new InMemorySessionStorage()
  return { sessionStorage, useCases: compose({ sessionStorage, clock: fixedClock(now) }) }
}

describe('compose', () => {
  it('monta o catálogo: lista, filtra e trata produto inexistente como null', async () => {
    const { useCases } = setup()
    expect(await useCases.catalog.listProducts({})).toHaveLength(12)
    expect(await useCases.catalog.listProducts({ query: 'caneca', categoryId: 'casa' })).toEqual([
      expect.objectContaining({ id: 'p-09' }),
    ])
    await expect(useCases.catalog.getProduct('nao-existe')).resolves.toBeNull()
  })

  it('carrinho e preço conversam pelo mesmo modelo de domínio', async () => {
    const { useCases } = setup()
    const cart = await useCases.cart.addToCart('p-06')
    expect(useCases.pricing.priceCart({ cart, coupon: null }).totalInCents).toBe(45900)
  })

  it('o relógio injetado decide a validade do cupom', async () => {
    await expect(setup().useCases.pricing.findCoupon('natal2025')).rejects.toBeInstanceOf(CouponExpiredError)
    await expect(setup(Date.UTC(2025, 11, 1)).useCases.pricing.findCoupon('natal2025')).resolves.toMatchObject({
      code: 'NATAL2025',
    })
  })

  it('login grava a sessão, e o token passa a ir nas requisições', async () => {
    const { useCases, sessionStorage } = setup()
    await useCases.account.login(demoCredentials)
    expect(sessionStorage.get()?.token).toBe('demo-token.u-01')
    await expect(useCases.account.getCurrentUser()).resolves.toEqual(demoSession.user)
  })

  it('credencial inválida vira InvalidCredentialsError', async () => {
    const { useCases } = setup()
    await expect(useCases.account.login({ ...demoCredentials, password: 'errada123' })).rejects.toBeInstanceOf(
      InvalidCredentialsError,
    )
  })

  it('401 num endpoint autenticado encerra a sessão', async () => {
    const { useCases, sessionStorage } = setup()
    sessionStorage.save({ ...demoSession, token: 'token-invalido' })

    await expect(useCases.account.getCurrentUser()).rejects.toBeInstanceOf(UnauthorizedError)
    expect(sessionStorage.get()).toBeNull()
  })
})
