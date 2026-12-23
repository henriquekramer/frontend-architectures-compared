import type { RouteObject } from 'react-router'
import { routePatterns } from '@/shared/routes'
import { RequireAuth } from './components/RequireAuth'
import { LoginPage } from './pages/LoginPage'
import { ProfilePage } from './pages/ProfilePage'

/** Rotas que o módulo entrega ao shell. O próprio módulo protege /conta. */
export const accountRoutes: RouteObject[] = [
  { path: routePatterns.login, element: <LoginPage /> },
  { element: <RequireAuth />, children: [{ path: routePatterns.profile, element: <ProfilePage /> }] },
]
