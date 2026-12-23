import { RequestFailedError } from '@/application/shared/errors'

/**
 * 4xx com o status HTTP. Só a infraestrutura conhece o status: os adapters o traduzem
 * em resultado de negócio (404 → null, 401 no login → InvalidCredentialsError).
 * O que não for traduzido chega à presentation como um RequestFailedError genérico.
 */
export class HttpStatusError extends RequestFailedError {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export function isHttpStatus(error: unknown, status: number): error is HttpStatusError {
  return error instanceof HttpStatusError && error.status === status
}
