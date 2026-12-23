import { QueryClient } from '@tanstack/react-query'
import { ServiceUnavailableError } from '@/application/shared/errors'

const MAX_RETRIES = 2

/**
 * Só vale repetir o que pode ser transitório (rede, 5xx). A presentation não vê status HTTP:
 * decide pela classe do erro que a aplicação entrega.
 */
export function shouldRetry(failureCount: number, error: unknown) {
  return error instanceof ServiceUnavailableError && failureCount < MAX_RETRIES
}

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: shouldRetry,
      },
    },
  })
}
