import { useMutation } from '@tanstack/react-query'
import { useSessionStore } from '@/entities/user'
import { login } from '../api/login'

export function useLogin() {
  const setSession = useSessionStore((state) => state.setSession)
  return useMutation({
    mutationFn: login,
    onSuccess: setSession,
  })
}
