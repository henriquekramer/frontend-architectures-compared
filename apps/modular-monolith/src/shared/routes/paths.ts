/**
 * Contrato de URLs do app (docs/adr/0005-urls-como-contrato-do-app.md).
 * Os módulos são donos das telas; as URLs são de todos. Assim um módulo cria link
 * para a tela de outro sem depender dele (ex.: o carrinho linka a página do produto).
 */

/** Padrões usados pelo routes.tsx de cada módulo. */
export const routePatterns = {
  catalog: '/',
  product: '/produto/:id',
  cart: '/carrinho',
  login: '/login',
  profile: '/conta',
} as const

/** Geradores de URL. */
export const paths = {
  catalog: () => routePatterns.catalog,
  product: (id: string) => `/produto/${encodeURIComponent(id)}`,
  cart: () => routePatterns.cart,
  login: () => routePatterns.login,
  profile: () => routePatterns.profile,
} as const
