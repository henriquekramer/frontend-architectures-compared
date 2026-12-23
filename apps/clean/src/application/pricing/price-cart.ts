import type { Clock } from '@/application/shared/clock'
import { priceCart as priceCartRule } from '@/domain/pricing/price-cart'
import type { PricingUseCases } from './use-cases'

export const priceCart =
  ({ clock }: { clock: Clock }): PricingUseCases['priceCart'] =>
  ({ cart, coupon }) =>
    priceCartRule(cart, coupon, clock.now())
