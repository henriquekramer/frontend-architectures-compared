import type { RouteObject } from 'react-router'
import { routePatterns } from '@/shared/routes'
import { CatalogHomePage } from './pages/CatalogHomePage'
import { ProductDetailsPage } from './pages/ProductDetailsPage'

/** Rotas que o módulo entrega ao shell. As URLs vêm do contrato de shared/routes. */
export const catalogRoutes: RouteObject[] = [
  { path: routePatterns.catalog, element: <CatalogHomePage /> },
  { path: routePatterns.product, element: <ProductDetailsPage /> },
]
