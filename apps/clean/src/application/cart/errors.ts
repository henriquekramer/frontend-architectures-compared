import { AppError } from '@/application/shared/errors'

export class InvalidQuantityError extends AppError {
  readonly quantity: number

  constructor(quantity: number) {
    super(`Quantidade inválida: ${quantity}`)
    this.quantity = quantity
  }
}
