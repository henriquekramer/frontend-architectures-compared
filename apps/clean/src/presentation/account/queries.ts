import { useQuery } from '@tanstack/react-query'
import { useUseCases } from '@/presentation/app/use-cases-context'
import { useSession } from './use-session'

export const accountKeys = {
  all: () => ['account'] as const,
  me: () => [...accountKeys.all(), 'me'] as const,
}

/** Dados vindos do servidor (/me), não da sessão: ilustra estado do servidor × estado do cliente. */
export function useCurrentUser() {
  const { account } = useUseCases()
  const session = useSession()
  return useQuery({ queryKey: accountKeys.me(), queryFn: () => account.getCurrentUser(), enabled: session !== null })
}
