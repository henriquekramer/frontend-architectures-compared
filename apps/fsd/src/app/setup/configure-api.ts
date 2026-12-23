import type { QueryClient } from '@tanstack/react-query'
import { getSessionToken, userQueries, useSessionStore } from '@/entities/user'
import { configureHttpClient } from '@/shared/api'
import { paths } from '@/shared/routes'

type ConfigureApiOptions = {
  queryClient: QueryClient
  navigate: (to: string) => void
}

/**
 * Inversão de dependência: shared/api não pode importar entities/user.
 * Só o app, que pode importar qualquer camada, liga as duas pontas.
 * Ver docs/adr/0004-inversao-de-dependencia-no-auth.md
 */
export function configureApi({ queryClient, navigate }: ConfigureApiOptions) {
  configureHttpClient({
    getToken: getSessionToken,
    onUnauthorized: () => {
      useSessionStore.getState().clearSession()
      queryClient.removeQueries({ queryKey: userQueries.me().queryKey })
      navigate(paths.login())
    },
  })
}
