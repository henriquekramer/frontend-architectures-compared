import { Navigate, Outlet, useLocation } from 'react-router'
import { paths } from '@/presentation/app/paths'
import { useSession } from './use-session'

/** Guard das rotas protegidas. Fica na Conta: quem é dono da sessão é dono da regra de acesso. */
export function RequireAuth() {
  const session = useSession()
  const location = useLocation()

  if (!session) {
    return <Navigate to={paths.login()} replace state={{ from: `${location.pathname}${location.search}` }} />
  }
  return <Outlet />
}
