import type { AccountUseCases } from './account/use-cases'
import type { CartUseCases } from './cart/use-cases'
import type { CatalogUseCases } from './catalog/use-cases'
import type { PricingUseCases } from './pricing/use-cases'

/**
 * Tudo o que a presentation pode pedir ao centro (portas de entrada).
 * Quem monta este objeto é a composition root (src/main/compose.ts).
 */
export type UseCases = {
  catalog: CatalogUseCases
  cart: CartUseCases
  pricing: PricingUseCases
  account: AccountUseCases
}
