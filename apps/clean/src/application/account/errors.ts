import { AppError } from '@/application/shared/errors'

export class InvalidCredentialsError extends AppError {
  constructor() {
    super('E-mail ou senha não conferem')
  }
}
