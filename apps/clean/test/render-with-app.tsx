import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router'
import type { UseCases } from '@/application/use-cases'
import { compose, type ComposeOverrides } from '@/main/compose'
import { UseCasesProvider } from '@/presentation/app/use-cases-context'
import { fixedClock } from './fakes/fixed-clock'
import { InMemorySessionStorage } from './fakes/in-memory-session-storage'

type RenderOptions = {
  /** URL inicial, ex.: '/?q=teclado' */
  route?: string
  /** Padrão da rota que renderiza `ui`, ex.: '/produto/:id'. O padrão '*' casa com qualquer URL. */
  path?: string
  queryClient?: QueryClient
  /** Padrão: o compose() real sobre o MSW, com relógio fixo e sessão em memória. */
  useCases?: UseCases
}

export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
}

/** A composition root real (adapters HTTP sobre o MSW), com o relógio e a sessão trocados. */
export function createTestUseCases(overrides: ComposeOverrides = {}) {
  const sessionStorage = overrides.sessionStorage ?? new InMemorySessionStorage()
  return { sessionStorage, useCases: compose({ clock: fixedClock(), ...overrides, sessionStorage }) }
}

/** Renderiza uma tabela de rotas com o mesmo contexto que a App fornece. */
export function renderRoutes(
  routes: RouteObject[],
  {
    route = '/',
    queryClient = createTestQueryClient(),
    useCases = createTestUseCases().useCases,
  }: Omit<RenderOptions, 'path'> = {},
) {
  const router = createMemoryRouter(routes, { initialEntries: [route] })
  const user = userEvent.setup()
  const result = render(
    <UseCasesProvider useCases={useCases}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </UseCasesProvider>,
  )
  return { ...result, user, queryClient, router, useCases }
}

export function renderWithApp(ui: ReactElement, { path = '*', ...options }: RenderOptions = {}) {
  return renderRoutes([{ path, element: ui }], options)
}
