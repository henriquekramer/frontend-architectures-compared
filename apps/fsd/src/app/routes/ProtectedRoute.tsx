import { Navigate, Outlet, useLocation } from 'react-router'
import { selectIsAuthenticated, useSessionStore } from '@/entities/user'
import { paths } from '@/shared/routes'

/** Guard de rota: vive no app porque combina o router com a sessão (entities/user). */
export function ProtectedRoute() {
  const isAuthenticated = useSessionStore(selectIsAuthenticated)
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to={paths.login()} replace state={{ from: `${location.pathname}${location.search}` }} />
  }
  return <Outlet />
}
