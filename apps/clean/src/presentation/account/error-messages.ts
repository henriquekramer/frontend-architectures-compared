import { InvalidCredentialsError } from '@/application/account/errors'
import { genericErrorMessage } from '@/presentation/app/error-messages'

export function accountErrorMessage(error: unknown): string {
  if (error instanceof InvalidCredentialsError) return 'E-mail ou senha inválidos'
  return genericErrorMessage(error)
}
