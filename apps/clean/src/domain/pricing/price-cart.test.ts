import { TEST_NOW } from '@test/fakes/fixed-clock'
import { coupons } from '@test/fixtures/coupons'
import { cartWith, products } from '@test/fixtures/products'
import { describe, expect, it } from 'vitest'
import { normalizeCouponCode, type Coupon } from './coupon'
import { freeShippingHint, priceCart } from './price-cart'
import { promotionFor } from './promotions'

const { architectureBook, reactBook, typescriptBook, testingBook, keyboard, mug, lamp } = products
const PROMOTION_LABEL = 'Leve 3, pague 2 (Livros)'

describe('priceCart', () => {
  describe('frete', () => {
    it('carrinho vazio: tudo zero, sem frete', () => {
      expect(priceCart(cartWith(), null, TEST_NOW)).toEqual({
        itemsTotalInCents: 0,
        promotions: [],
        coupon: null,
        shippingInCents: 0,
        missingForFreeShippingInCents: 0,
        totalInCents: 0,
      })
    })

    it('abaixo de R$ 200 cobra R$ 19,90 e diz quanto falta para o frete grátis', () => {
      expect(priceCart(cartWith([mug, 1]), null, TEST_NOW)).toMatchObject({
        itemsTotalInCents: 7990,
        shippingInCents: 1990,
        missingForFreeShippingInCents: 12010,
        totalInCents: 9980,
      })
    })

    it('R$ 200 exatos já têm frete grátis; R$ 199,99 não', () => {
      const exact = { ...mug, id: 'x-200', priceInCents: 20000 }
      const almost = { ...mug, id: 'x-19999', priceInCents: 19999 }
      expect(priceCart(cartWith([exact, 1]), null, TEST_NOW)).toMatchObject({
        shippingInCents: 0,
        missingForFreeShippingInCents: 0,
        totalInCents: 20000,
      })
      expect(priceCart(cartWith([almost, 1]), null, TEST_NOW)).toMatchObject({
        shippingInCents: 1990,
        missingForFreeShippingInCents: 1,
      })
    })

    it('o limite do frete grátis considera o valor depois dos descontos', () => {
      // R$ 209,80 em itens, mas com CASA15 sobram R$ 178,33: volta a cobrar frete
      expect(priceCart(cartWith([lamp, 1], [mug, 1]), coupons.home15, TEST_NOW)).toMatchObject({
        itemsTotalInCents: 20980,
        shippingInCents: 1990,
        missingForFreeShippingInCents: 2167,
        totalInCents: 17833 + 1990,
      })
    })
  })

  describe('leve 3, pague 2 em Livros', () => {
    it('com 3 livros, o mais barato sai de graça', () => {
      const pricing = priceCart(cartWith([architectureBook, 1], [reactBook, 1], [typescriptBook, 1]), null, TEST_NOW)
      expect(pricing.promotions).toEqual([{ label: PROMOTION_LABEL, discountInCents: 6900 }])
      expect(pricing.totalInCents).toBe(23340 - 6900 + 1990)
    })

    it('com 2 livros não há desconto', () => {
      expect(priceCart(cartWith([architectureBook, 1], [reactBook, 1]), null, TEST_NOW).promotions).toEqual([])
    })

    it('conta unidades: 3 unidades do mesmo livro também valem', () => {
      expect(priceCart(cartWith([testingBook, 3]), null, TEST_NOW).promotions).toEqual([
        { label: PROMOTION_LABEL, discountInCents: 5990 },
      ])
    })

    it('agrupa de 3 em 3, do mais caro para o mais barato', () => {
      // unidades: 89,90 ×4 e 69,00 ×2 → grupos [89,90 89,90 89,90] e [89,90 69,00 69,00]
      expect(priceCart(cartWith([architectureBook, 4], [typescriptBook, 2]), null, TEST_NOW).promotions).toEqual([
        { label: PROMOTION_LABEL, discountInCents: 8990 + 6900 },
      ])
    })

    it('itens de outras categorias não contam para a promoção', () => {
      expect(priceCart(cartWith([architectureBook, 1], [reactBook, 1], [mug, 1]), null, TEST_NOW).promotions).toEqual([])
    })
  })

  describe('cupom', () => {
    it('exemplo de referência da spec: 3 livros, caneca e BEMVINDO10', () => {
      const cart = cartWith([architectureBook, 1], [reactBook, 1], [typescriptBook, 1], [mug, 1])
      expect(priceCart(cart, coupons.welcome10, TEST_NOW)).toEqual({
        itemsTotalInCents: 31330,
        promotions: [{ label: PROMOTION_LABEL, discountInCents: 6900 }],
        coupon: { code: 'BEMVINDO10', outcome: { status: 'applied', discountInCents: 2443 } },
        shippingInCents: 0,
        missingForFreeShippingInCents: 0,
        totalInCents: 21987,
      })
    })

    it('o mínimo é comparado com o valor depois da promoção', () => {
      // R$ 179,70 em livros, R$ 119,80 depois do leve 3, pague 2: não chega aos R$ 150 do MENOS30
      const pricing = priceCart(cartWith([testingBook, 3]), coupons.minus30, TEST_NOW)
      expect(pricing.coupon).toEqual({ code: 'MENOS30', outcome: { status: 'below-minimum', missingInCents: 3020 } })
      expect(pricing.totalInCents).toBe(11980 + 1990)
    })

    it('valor fixo desconta o valor do cupom', () => {
      const pricing = priceCart(cartWith([keyboard, 1]), coupons.minus30, TEST_NOW)
      expect(pricing.coupon?.outcome).toEqual({ status: 'applied', discountInCents: 3000 })
      expect(pricing.totalInCents).toBe(42900)
    })

    it('valor fixo nunca passa do valor que sobrou, e o total nunca fica negativo', () => {
      const huge: Coupon = { code: 'MENOS1000', kind: 'fixed', amountInCents: 100000 }
      const pricing = priceCart(cartWith([mug, 1]), huge, TEST_NOW)
      expect(pricing.coupon?.outcome).toEqual({ status: 'applied', discountInCents: 7990 })
      expect(pricing.totalInCents).toBe(1990)
    })

    it('cupom de categoria incide só nos itens dela, arredondando para o centavo mais próximo', () => {
      // 15% de R$ 79,90 = R$ 11,985 → R$ 11,99
      const pricing = priceCart(cartWith([mug, 1], [keyboard, 1]), coupons.home15, TEST_NOW)
      expect(pricing.coupon?.outcome).toEqual({ status: 'applied', discountInCents: 1199 })
      expect(pricing.totalInCents).toBe(7990 + 45900 - 1199)
    })

    it('cupom de categoria sem item elegível não desconta nada', () => {
      const pricing = priceCart(cartWith([keyboard, 1]), coupons.home15, TEST_NOW)
      expect(pricing.coupon?.outcome).toEqual({ status: 'no-eligible-items' })
      expect(pricing.totalInCents).toBe(45900)
    })

    it('cupom de categoria desconta a parte da promoção automática que caiu nela', () => {
      const books20: Coupon = { code: 'LIVROS20', kind: 'percentage', percent: 20, categoryId: 'livros' }
      const cart = cartWith([architectureBook, 1], [reactBook, 1], [typescriptBook, 1], [mug, 1])
      // livros: R$ 233,40 − R$ 69,00 da promoção = R$ 164,40; 20% = R$ 32,88
      expect(priceCart(cart, books20, TEST_NOW).coupon?.outcome).toEqual({ status: 'applied', discountInCents: 3288 })
    })

    it('cupom vencido não desconta; antes do vencimento, desconta', () => {
      const cart = cartWith([keyboard, 1])
      expect(priceCart(cart, coupons.christmas2025, TEST_NOW).coupon?.outcome).toEqual({ status: 'expired' })
      expect(priceCart(cart, coupons.christmas2025, Date.UTC(2025, 11, 1)).coupon?.outcome).toEqual({
        status: 'applied',
        discountInCents: 4590,
      })
    })

    it('no instante do vencimento o cupom já está vencido', () => {
      const cart = cartWith([keyboard, 1])
      expect(priceCart(cart, coupons.christmas2025, coupons.christmas2025.expiresAt).coupon?.outcome).toEqual({
        status: 'expired',
      })
    })

    it('revalida a cada cálculo: abaixo do mínimo, o cupom continua no resultado com o que falta', () => {
      expect(priceCart(cartWith([mug, 1]), coupons.welcome10, TEST_NOW).coupon).toEqual({
        code: 'BEMVINDO10',
        outcome: { status: 'below-minimum', missingInCents: 2010 },
      })
    })

    it('carrinho vazio com cupom: abaixo do mínimo, sem frete e total zero', () => {
      expect(priceCart(cartWith(), coupons.welcome10, TEST_NOW)).toMatchObject({
        coupon: { code: 'BEMVINDO10', outcome: { status: 'below-minimum', missingInCents: 10000 } },
        shippingInCents: 0,
        totalInCents: 0,
      })
    })
  })
})

describe('freeShippingHint', () => {
  it('carrinho vazio e produto acima do limite: o frete fica grátis', () => {
    expect(freeShippingHint(cartWith(), null, keyboard, TEST_NOW)).toEqual({ kind: 'becomes-free' })
  })

  it('carrinho vazio e produto abaixo do limite: diz quanto falta depois de adicionar', () => {
    expect(freeShippingHint(cartWith(), null, mug, TEST_NOW)).toEqual({ kind: 'missing', missingInCents: 12010 })
  })

  it('carrinho que já tem frete grátis', () => {
    expect(freeShippingHint(cartWith([keyboard, 1]), null, mug, TEST_NOW)).toEqual({ kind: 'already-free' })
  })

  it('soma a unidade à linha que já existe', () => {
    expect(freeShippingHint(cartWith([mug, 1]), null, mug, TEST_NOW)).toEqual({ kind: 'missing', missingInCents: 4020 })
  })

  it('considera o cupom aplicado', () => {
    // sem cupom, luminária + caneca passariam de R$ 200; com CASA15 ainda faltam R$ 21,67
    expect(freeShippingHint(cartWith([lamp, 1]), coupons.home15, mug, TEST_NOW)).toEqual({
      kind: 'missing',
      missingInCents: 2167,
    })
  })
})

describe('promotionFor', () => {
  it('livros têm o selo da promoção; outras categorias não', () => {
    expect(promotionFor(reactBook)).toEqual({ label: 'Leve 3, pague 2' })
    expect(promotionFor(mug)).toBeNull()
  })
})

describe('normalizeCouponCode', () => {
  it('tira espaços das pontas e passa para maiúsculas', () => {
    expect(normalizeCouponCode('  bemVindo10 ')).toBe('BEMVINDO10')
  })
})
