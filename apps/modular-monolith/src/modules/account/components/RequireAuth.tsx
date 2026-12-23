import { Navigate, Outlet, useLocation } from 'react-router'
import { paths } from '@/shared/routes'
import { selectIsAuthenticated, useSessionStore } from '../model/session-store'

/**
 * Guard das rotas protegidas. Vive no account porque quem é dono da sessão é dono da regra de acesso.
 * Exportado pela API pública para qualquer módulo proteger as próprias rotas.
 */
export function RequireAuth() {
  const isAuthenticated = useSessionStore(selectIsAuthenticated)
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to={paths.login()} replace state={{ from: `${location.pathname}${location.search}` }} />
  }
  return <Outlet />
}
