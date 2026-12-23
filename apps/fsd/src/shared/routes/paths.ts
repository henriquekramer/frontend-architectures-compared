/** Padrões usados na tabela de rotas (app/routes). */
export const routePatterns = {
  catalog: '/',
  product: '/produto/:id',
  cart: '/carrinho',
  login: '/login',
  profile: '/conta',
} as const

/** Geradores de URL: qualquer camada cria links sem importar pages. */
export const paths = {
  catalog: () => routePatterns.catalog,
  product: (id: string) => `/produto/${encodeURIComponent(id)}`,
  cart: () => routePatterns.cart,
  login: () => routePatterns.login,
  profile: () => routePatterns.profile,
} as const
