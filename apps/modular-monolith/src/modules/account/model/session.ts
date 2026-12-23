import type { QueryClient } from '@tanstack/react-query'
import { meQueries } from '../api/me.queries'
import { useSessionStore } from './session-store'

/** Para código fora do React: o shell passa esta função ao cliente HTTP. */
export const getSessionToken = () => useSessionStore.getState().token

/**
 * Encerra a sessão: limpa o token e remove o /me do cache.
 * É um comando com nome de negócio; quem está fora do módulo não precisa saber o que ele envolve.
 */
export function endSession(queryClient: QueryClient) {
  useSessionStore.getState().clearSession()
  queryClient.removeQueries({ queryKey: meQueries.me().queryKey })
}
