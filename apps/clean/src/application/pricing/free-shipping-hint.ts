import type { Clock } from '@/application/shared/clock'
import { freeShippingHint as freeShippingHintRule } from '@/domain/pricing/price-cart'
import type { PricingUseCases } from './use-cases'

export const freeShippingHint =
  ({ clock }: { clock: Clock }): PricingUseCases['freeShippingHint'] =>
  ({ cart, coupon, product }) =>
    freeShippingHintRule(cart, coupon, product, clock.now())
