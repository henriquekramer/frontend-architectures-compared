import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { createMemoryRouter, RouterProvider } from 'react-router'

type RenderOptions = {
  /** URL inicial, ex.: '/?q=teclado' */
  route?: string
  /** Padrão da rota que renderiza `ui`, ex.: '/produto/:id'. O padrão '*' casa com qualquer URL. */
  path?: string
  queryClient?: QueryClient
}

export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
}

/** Renderiza com o mesmo contexto que o app fornece: TanStack Query e router. */
export function renderWithAppContext(
  ui: ReactElement,
  { route = '/', path = '*', queryClient = createTestQueryClient() }: RenderOptions = {},
) {
  const router = createMemoryRouter([{ path, element: ui }], { initialEntries: [route] })
  const user = userEvent.setup()
  const result = render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return { ...result, user, queryClient, router }
}
