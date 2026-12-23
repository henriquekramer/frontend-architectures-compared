import { createBrowserRouter, type RouteObject } from 'react-router'
import { LoginPage } from '@/presentation/account/LoginPage'
import { ProfilePage } from '@/presentation/account/ProfilePage'
import { RequireAuth } from '@/presentation/account/RequireAuth'
import { CartPage } from '@/presentation/cart/CartPage'
import { CatalogPage } from '@/presentation/catalog/CatalogPage'
import { ProductDetailsPage } from '@/presentation/catalog/ProductDetailsPage'
import { MainLayout } from './layout/MainLayout'
import { NotFoundPage } from './NotFoundPage'
import { routePatterns } from './paths'
import { RouteError } from './RouteError'

/** Tabela de rotas: o único lugar que conhece todas as telas. */
export const routes: RouteObject[] = [
  {
    element: <MainLayout />,
    errorElement: <RouteError />,
    children: [
      { path: routePatterns.catalog, element: <CatalogPage /> },
      { path: routePatterns.product, element: <ProductDetailsPage /> },
      { path: routePatterns.cart, element: <CartPage /> },
      { path: routePatterns.login, element: <LoginPage /> },
      { element: <RequireAuth />, children: [{ path: routePatterns.profile, element: <ProfilePage /> }] },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

export const createAppRouter = () => createBrowserRouter(routes)
