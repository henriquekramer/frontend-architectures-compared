import { demoSession } from '@test/fakes/in-memory-auth-gateway'
import { InMemorySessionStorage } from '@test/fakes/in-memory-session-storage'
import { createTestQueryClient, createTestUseCases } from '@test/render-with-app'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import type { Session } from '@/domain/account/session'
import { App } from './App'
import { routes } from './router'

/** Monta a App real (rotas, providers, efeitos globais) sobre o compose() com MSW. */
function renderApp(url: string, session: Session | null = null) {
  const sessionStorage = new InMemorySessionStorage(session)
  const { useCases } = createTestUseCases({ sessionStorage })
  const router = createMemoryRouter(routes, { initialEntries: [url] })
  render(<App useCases={useCases} queryClient={createTestQueryClient()} router={router} />)
  return { router, sessionStorage, user: userEvent.setup() }
}

describe('fluxos de autenticação na App', () => {
  it('sair a partir de /conta leva ao catálogo e encerra a sessão', async () => {
    const { router, sessionStorage, user } = renderApp('/conta', demoSession)
    const main = await screen.findByRole('main')
    expect(await within(main).findByText('demo@mini-loja.test')).toBeInTheDocument()

    await user.click(within(main).getByRole('button', { name: 'Sair' }))

    expect(await screen.findByRole('heading', { name: 'Catálogo', level: 1 })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
    expect(sessionStorage.get()).toBeNull()
  })

  it('401 numa rota autenticada encerra a sessão, e o guard leva ao login', async () => {
    const { router, sessionStorage } = renderApp('/conta', { ...demoSession, token: 'token-invalido' })

    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
    expect(sessionStorage.get()).toBeNull()
  })

  it('entrar depois do redirecionamento volta para a rota de origem', async () => {
    const { user } = renderApp('/conta')

    await user.type(await screen.findByLabelText('E-mail'), 'demo@mini-loja.test')
    await user.type(screen.getByLabelText('Senha'), 'demo1234')
    await user.click(within(screen.getByRole('main')).getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByRole('heading', { name: 'Minha conta' })).toBeInTheDocument()
  })

  it('com a sessão guardada, o header mostra o usuário', async () => {
    renderApp('/', demoSession)

    expect(await screen.findByRole('link', { name: /Pessoa Demo/ })).toBeInTheDocument()
  })
})
