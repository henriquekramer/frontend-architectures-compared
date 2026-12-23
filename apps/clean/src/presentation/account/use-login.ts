import { useMutation } from '@tanstack/react-query'
import type { Credentials } from '@/application/account/ports'
import { useUseCases } from '@/presentation/app/use-cases-context'

export function useLogin() {
  const { account } = useUseCases()
  return useMutation({ mutationFn: (credentials: Credentials) => account.login(credentials) })
}
