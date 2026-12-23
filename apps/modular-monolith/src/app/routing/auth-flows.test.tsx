import { server } from '@mocks/node'
import { createTestQueryClient } from '@test/render-with-app-context'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { endSession, getSessionToken } from '@/modules/account'
import { configureHttpClient } from '@/shared/api'
import { AppProviders } from '../setup/AppProviders'
import { configureApi } from '../setup/configure-api'
import { routes } from './router'

/** Monta o app real (rotas dos módulos, providers e a ligação do HTTP com a sessão) numa URL. */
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

async function signIn(user: ReturnType<typeof userEvent.setup>) {
  await user.type(await screen.findByLabelText('E-mail'), 'demo@mini-loja.test')
  await user.type(screen.getByLabelText('Senha'), 'demo1234')
  await user.click(screen.getByRole('button', { name: 'Entrar' }))
}

describe('fluxos de autenticação no app', () => {
  // A store de sessão vive em memória entre os testes; o shell só a encerra pela API pública do account.
  beforeEach(() => endSession(createTestQueryClient()))
  afterEach(() => configureHttpClient({ getToken: () => null, onUnauthorized: () => {} }))

  it('a rota protegida leva ao login e, depois de entrar, volta para ela', async () => {
    const { router, user } = renderApp('/conta')
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument()

    await signIn(user)

    expect(await screen.findByRole('heading', { name: 'Minha conta' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/conta')
    // Já em /conta: o e-mail agora vem do /me, não do texto de demonstração do login.
    expect(await within(screen.getByRole('main')).findByText('demo@mini-loja.test')).toBeInTheDocument()
  })

  it('sair a partir de /conta leva ao catálogo e encerra a sessão', async () => {
    const { router, user } = renderApp('/conta')
    await signIn(user)
    // Espera sair do /login: a página de login também mostra o e-mail de demonstração.
    expect(await screen.findByRole('heading', { name: 'Minha conta' })).toBeInTheDocument()
    const main = screen.getByRole('main')
    expect(await within(main).findByText('demo@mini-loja.test')).toBeInTheDocument()

    await user.click(within(main).getByRole('button', { name: 'Sair' }))

    expect(await screen.findByRole('heading', { name: 'Catálogo' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
    expect(getSessionToken()).toBeNull()
    expect(screen.getByRole('link', { name: 'Entrar' })).toBeInTheDocument()
  })

  it('401 numa rota autenticada encerra a sessão e leva ao login', async () => {
    let meCalls = 0
    server.use(
      http.get('/api/me', () => {
        meCalls += 1
        return HttpResponse.json({ message: 'Sessão expirada' }, { status: 401 })
      }),
    )
    const { router, user } = renderApp('/conta')

    await signIn(user)

    await waitFor(() => expect(meCalls).toBe(1))
    await waitFor(() => expect(getSessionToken()).toBeNull())
    expect(router.state.location.pathname).toBe('/login')
    expect(screen.getByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
  })
})
