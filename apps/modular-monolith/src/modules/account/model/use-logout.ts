import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { paths } from '@/shared/routes'
import { endSession } from './session'

export function useLogout() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return async () => {
    // Navega antes de encerrar a sessão: numa rota protegida, encerrar primeiro faz o
    // RequireAuth redirecionar para /login, e a ida ao catálogo é cancelada.
    // flushSync: por padrão o React Router aplica a navegação numa transição do React, então a
    // página protegida (e o RequireAuth) ainda estaria montada quando a sessão fosse encerrada.
    await navigate(paths.catalog(), { replace: true, flushSync: true })
    endSession(queryClient)
  }
}
