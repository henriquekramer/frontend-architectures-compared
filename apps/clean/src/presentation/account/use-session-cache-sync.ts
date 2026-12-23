import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useUseCases } from '@/presentation/app/use-cases-context'
import { accountKeys } from './queries'

/**
 * Quando a sessão acaba (logout ou 401), os dados da conta saem do cache.
 * Montado uma vez, na App. A infraestrutura nunca mexe no cache nem navega.
 */
export function useSessionCacheSync() {
  const { account } = useUseCases()
  const queryClient = useQueryClient()

  useEffect(
    () =>
      account.subscribeSession(() => {
        if (account.getSession() === null) queryClient.removeQueries({ queryKey: accountKeys.all() })
      }),
    [account, queryClient],
  )
}
