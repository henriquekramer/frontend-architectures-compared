import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { useSessionStore } from '../model/session-store'
import { RequireAuth } from './RequireAuth'

function LoginProbe() {
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  return <p>Tela de login (voltar para {from})</p>
}

function renderAt(url: string) {
  const router = createMemoryRouter(
    [
      { element: <RequireAuth />, children: [{ path: '/conta', element: <p>Área privada</p> }] },
      { path: '/login', element: <LoginProbe /> },
    ],
    { initialEntries: [url] },
  )
  render(<RouterProvider router={router} />)
}

describe('RequireAuth', () => {
  beforeEach(() => useSessionStore.getState().clearSession())

  it('sem sessão, redireciona para /login guardando a rota de origem com a query', async () => {
    renderAt('/conta?aba=dados')

    expect(await screen.findByText('Tela de login (voltar para /conta?aba=dados)')).toBeInTheDocument()
  })

  it('com sessão, renderiza a rota protegida', async () => {
    useSessionStore.getState().setSession({
      token: 'demo-token.u-01',
      user: { id: 'u-01', name: 'Pessoa Demo', email: 'demo@mini-loja.test' },
    })

    renderAt('/conta')

    expect(await screen.findByText('Área privada')).toBeInTheDocument()
  })
})
