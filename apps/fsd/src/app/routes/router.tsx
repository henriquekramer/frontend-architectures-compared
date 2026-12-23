import { createBrowserRouter, type RouteObject } from 'react-router'
import { LoginPage } from '@/pages/account/login'
import { ProfilePage } from '@/pages/account/profile'
import { CatalogHomePage } from '@/pages/catalog/catalog-home'
import { ProductDetailsPage } from '@/pages/catalog/product-details'
import { CartPage } from '@/pages/checkout/cart'
import { NotFoundPage } from '@/pages/not-found'
import { routePatterns } from '@/shared/routes'
import { MainLayout } from '../layouts/MainLayout'
import { ProtectedRoute } from './ProtectedRoute'
import { RouteError } from './RouteError'

/** Tabela de rotas: o único lugar que conhece todas as pages. */
export const routes: RouteObject[] = [
  {
    element: <MainLayout />,
    errorElement: <RouteError />,
    children: [
      { path: routePatterns.catalog, element: <CatalogHomePage /> },
      { path: routePatterns.product, element: <ProductDetailsPage /> },
      { path: routePatterns.cart, element: <CartPage /> },
      { path: routePatterns.login, element: <LoginPage /> },
      {
        element: <ProtectedRoute />,
        children: [{ path: routePatterns.profile, element: <ProfilePage /> }],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

export const createAppRouter = () => createBrowserRouter(routes)
