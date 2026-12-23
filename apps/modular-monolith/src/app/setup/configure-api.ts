import type { QueryClient } from '@tanstack/react-query'
import { endSession, getSessionToken } from '@/modules/account'
import { configureHttpClient } from '@/shared/api'
import { paths } from '@/shared/routes'

type ConfigureApiOptions = {
  queryClient: QueryClient
  navigate: (to: string) => void
}

/**
 * Inversão de dependência: shared/api não pode importar módulos.
 * O shell, que conhece todos, liga o cliente HTTP à sessão do account pela API pública dele.
 * Ver docs/adr/0006-inversao-de-dependencia-no-http.md
 */
export function configureApi({ queryClient, navigate }: ConfigureApiOptions) {
  configureHttpClient({
    getToken: getSessionToken,
    onUnauthorized: () => {
      endSession(queryClient)
      navigate(paths.login())
    },
  })
}
