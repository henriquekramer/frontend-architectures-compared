import { ServiceUnavailableError, UnauthorizedError } from '@/application/shared/errors'

/** Texto para a pessoa. Cada domínio traduz os próprios erros e cai aqui no resto. */
export function genericErrorMessage(error: unknown): string {
  if (error instanceof ServiceUnavailableError) return 'Não foi possível conectar ao servidor. Tente novamente.'
  if (error instanceof UnauthorizedError) return 'Sua sessão expirou. Entre novamente.'
  return 'Não foi possível concluir a operação.'
}
