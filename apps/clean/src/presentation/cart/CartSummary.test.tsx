import { createInMemoryUseCases } from '@test/fakes/create-in-memory-use-cases'
import { coupons } from '@test/fixtures/coupons'
import { cartWith, products } from '@test/fixtures/products'
import { renderWithApp } from '@test/render-with-app'
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Cart } from '@/domain/cart/cart'
import type { Coupon } from '@/domain/pricing/coupon'
import { useAppliedCouponStore } from './applied-coupon-store'
import { CartSummary } from './CartSummary'

// Sem MSW: os casos de uso reais sobre adapters em memória. A tela não sabe a diferença.
function renderSummary(cart: Cart, coupon: Coupon | null = null) {
  useAppliedCouponStore.setState({ coupon })
  return renderWithApp(<CartSummary />, { useCases: createInMemoryUseCases({ cart }).useCases })
}

const line = (label: string) => screen.getByText(label).closest('li')

describe('CartSummary', () => {
  it('exemplo de referência: promoção, cupom, frete grátis e total', async () => {
    const { architectureBook, reactBook, typescriptBook, mug } = products
    renderSummary(cartWith([architectureBook, 1], [reactBook, 1], [typescriptBook, 1], [mug, 1]), coupons.welcome10)

    expect(await screen.findByText('Total: R$ 219,87', { normalizer: (text) => text.replace(/\s/g, ' ') })).toBeInTheDocument()
    expect(line('Soma dos itens (4 itens)')).toHaveTextContent('R$ 313,30')
    expect(line('Leve 3, pague 2 (Livros)')).toHaveTextContent('− R$ 69,00')
    expect(line('Cupom BEMVINDO10')).toHaveTextContent('− R$ 24,43')
    expect(line('Frete')).toHaveTextContent('grátis')
    expect(screen.queryByText(/para o frete grátis/)).not.toBeInTheDocument()
  })

  it('abaixo do limite: cobra o frete e diz quanto falta', async () => {
    renderSummary(cartWith([products.mug, 1]))

    expect(await screen.findByText(/Faltam R\$\s120,10 para o frete grátis/)).toBeInTheDocument()
    expect(line('Frete')).toHaveTextContent('R$ 19,90')
    expect(screen.getByText(/Total: R\$\s99,80/)).toBeInTheDocument()
  })

  it('cupom abaixo do mínimo continua aplicado e diz o motivo', async () => {
    renderSummary(cartWith([products.mug, 1]), coupons.welcome10)

    expect(await screen.findByText(/Faltam R\$\s20,10 para usar este cupom/)).toBeInTheDocument()
    expect(line('Cupom BEMVINDO10')).toHaveTextContent('não aplicado')
  })

  it('carrinho vazio mostra o estado vazio', async () => {
    renderSummary(cartWith())

    expect(await screen.findByText('Seu carrinho está vazio')).toBeInTheDocument()
  })
})
