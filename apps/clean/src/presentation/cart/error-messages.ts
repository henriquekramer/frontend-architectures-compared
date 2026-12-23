import { InvalidQuantityError } from '@/application/cart/errors'
import { CouponExpiredError, CouponNotFoundError } from '@/application/pricing/errors'
import { genericErrorMessage } from '@/presentation/app/error-messages'

export function cartErrorMessage(error: unknown): string {
  if (error instanceof CouponNotFoundError) return 'Cupom não encontrado'
  if (error instanceof CouponExpiredError) return 'Cupom expirado'
  if (error instanceof InvalidQuantityError) return 'A quantidade mínima é 1'
  return genericErrorMessage(error)
}
