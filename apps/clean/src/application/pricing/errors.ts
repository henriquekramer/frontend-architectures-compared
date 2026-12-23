import { AppError } from '@/application/shared/errors'

export class CouponNotFoundError extends AppError {
  constructor(code: string) {
    super(`Cupom não encontrado: ${code}`)
  }
}

export class CouponExpiredError extends AppError {
  constructor(code: string) {
    super(`Cupom vencido: ${code}`)
  }
}
