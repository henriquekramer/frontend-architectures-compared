import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { userQueries, useSessionStore } from '@/entities/user'
import { paths } from '@/shared/routes'

export function useLogout() {
  const clearSession = useSessionStore((state) => state.clearSession)
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return async () => {
    // Navega antes de limpar a sessão: numa rota protegida, limpar primeiro faz o
    // ProtectedRoute redirecionar para /login e a ida ao catálogo é cancelada.
    // flushSync: por padrão o React Router aplica a navegação numa transição do React, então a
    // página protegida (e o ProtectedRoute) ainda estaria montada quando a sessão fosse limpa.
    await navigate(paths.catalog(), { replace: true, flushSync: true })
    clearSession()
    queryClient.removeQueries({ queryKey: userQueries.me().queryKey })
  }
}
