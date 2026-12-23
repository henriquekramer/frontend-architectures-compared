import type { Cents } from '@/domain/shared/money'

const MIN_INSTALLMENT_IN_CENTS = 5000
const MAX_INSTALLMENTS = 10

export type InstallmentPlan = { count: number; valueInCents: Cents }

/** Regra de negócio pura: parcelamento sem juros com parcela mínima de R$ 50, até 10x. */
export function getInstallmentPlan(priceInCents: Cents): InstallmentPlan | null {
  const count = Math.min(MAX_INSTALLMENTS, Math.floor(priceInCents / MIN_INSTALLMENT_IN_CENTS))
  if (count < 2) return null
  return { count, valueInCents: Math.ceil(priceInCents / count) }
}
