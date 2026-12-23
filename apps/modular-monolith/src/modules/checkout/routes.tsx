import type { RouteObject } from 'react-router'
import { routePatterns } from '@/shared/routes'
import { CartPage } from './pages/CartPage'

/** Rotas que o módulo entrega ao shell. A URL vem do contrato de shared/routes. */
export const checkoutRoutes: RouteObject[] = [{ path: routePatterns.cart, element: <CartPage /> }]
