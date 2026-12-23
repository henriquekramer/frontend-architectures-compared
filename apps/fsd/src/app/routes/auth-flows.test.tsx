import { createTestQueryClient } from '@test/render-with-app-context'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useSessionStore } from '@/entities/user'
import { configureHttpClient } from '@/shared/api'
import { AppProviders } from '../setup/AppProviders'
import { configureApi } from '../setup/configure-api'
import { routes } from './router'

const demoUser = { id: 'u-01', name: 'Pessoa Demo', email: 'demo@mini-loja.test' }

/** Monta o app real (rotas, providers e ligação do HTTP com a sessão) numa URL. */
function renderApp(url: string) {
  const queryClient = createTestQueryClient()
  const router = createMemoryRouter(routes, { initialEntries: [url] })
  configureApi({ queryClient, navigate: (to) => void router.navigate(to) })
  render(
    <AppProviders queryClient={queryClient}>
      <RouterProvider router={router} />
    </AppProviders>,
  )
  return { router, user: userEvent.setup() }
}

describe('fluxos de autenticação no app', () => {
  beforeEach(() => useSessionStore.getState().clearSession())
  afterEach(() => configureHttpClient({ getToken: () => null, onUnauthorized: () => {} }))

  it('sair a partir de /conta leva ao catálogo e limpa a sessão', async () => {
    useSessionStore.getState().setSession({ token: 'demo-token.u-01', user: demoUser })
    const { router, user } = renderApp('/conta')
    const main = await screen.findByRole('main')
    expect(await within(main).findByText('demo@mini-loja.test')).toBeInTheDocument()

    await user.click(within(main).getByRole('button', { name: 'Sair' }))

    expect(await screen.findByRole('heading', { name: 'Catálogo' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
    expect(useSessionStore.getState().token).toBeNull()
  })

  it('401 numa rota autenticada limpa a sessão e leva ao login', async () => {
    useSessionStore.getState().setSession({ token: 'token-invalido', user: demoUser })
    const { router } = renderApp('/conta')

    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
    expect(useSessionStore.getState().token).toBeNull()
  })
})
