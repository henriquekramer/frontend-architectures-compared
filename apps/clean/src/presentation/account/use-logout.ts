import { useNavigate } from 'react-router'
import { paths } from '@/presentation/app/paths'
import { useUseCases } from '@/presentation/app/use-cases-context'

export function useLogout() {
  const { account } = useUseCases()
  const navigate = useNavigate()

  return async () => {
    // Navega antes de encerrar a sessão: numa rota protegida, encerrar primeiro faz o
    // RequireAuth redirecionar para /login, e a ida ao catálogo é cancelada.
    // flushSync: por padrão o React Router aplica a navegação numa transição do React, e a
    // página protegida (com o RequireAuth) ainda estaria montada quando a sessão acabasse.
    await navigate(paths.catalog(), { replace: true, flushSync: true })
    // O /me sai do cache pelo useSessionCacheSync, montado na App.
    account.endSession()
  }
}
