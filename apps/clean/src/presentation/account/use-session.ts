import { useSyncExternalStore } from 'react'
import { useUseCases } from '@/presentation/app/use-cases-context'

/** A presentation reage à sessão sem saber onde ela fica guardada (port SessionStorage). */
export function useSession() {
  const { account } = useUseCases()
  return useSyncExternalStore(account.subscribeSession, account.getSession)
}
