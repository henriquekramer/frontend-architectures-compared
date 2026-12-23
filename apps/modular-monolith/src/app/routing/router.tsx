import { createBrowserRouter, type RouteObject } from 'react-router'
import { accountRoutes } from '@/modules/account'
import { catalogRoutes } from '@/modules/catalog'
import { checkoutRoutes } from '@/modules/checkout'
import { MainLayout } from '../layout/MainLayout'
import { NotFoundPage } from '../pages/NotFoundPage'
import { RouteError } from './RouteError'

/** O shell só junta as rotas que cada módulo entrega. Cada módulo é dono das suas telas. */
export const routes: RouteObject[] = [
  {
    element: <MainLayout />,
    errorElement: <RouteError />,
    children: [...catalogRoutes, ...checkoutRoutes, ...accountRoutes, { path: '*', element: <NotFoundPage /> }],
  },
]

export const createAppRouter = () => createBrowserRouter(routes)
