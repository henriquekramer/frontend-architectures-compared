import { demoSession } from '@test/fakes/in-memory-auth-gateway'
import { InMemorySessionStorage } from '@test/fakes/in-memory-session-storage'
import { createTestUseCases, renderRoutes } from '@test/render-with-app'
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LogoutButton } from './LogoutButton'
import { RequireAuth } from './RequireAuth'

describe('useLogout', () => {
  it('a partir de uma rota protegida, sair leva ao catálogo (e não ao login) e encerra a sessão', async () => {
    const sessionStorage = new InMemorySessionStorage(demoSession)
    const { useCases } = createTestUseCases({ sessionStorage })
    const { user, router } = renderRoutes(
      [
        { path: '/', element: <h1>Catálogo</h1> },
        { path: '/login', element: <h1>Entrar</h1> },
        { element: <RequireAuth />, children: [{ path: '/conta', element: <LogoutButton /> }] },
      ],
      { route: '/conta', useCases },
    )

    await user.click(await screen.findByRole('button', { name: 'Sair' }))

    expect(await screen.findByRole('heading', { name: 'Catálogo' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
    expect(sessionStorage.get()).toBeNull()
  })
})
