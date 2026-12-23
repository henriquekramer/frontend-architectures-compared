import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { useSessionStore } from '@/entities/user'
import { ProtectedRoute } from './ProtectedRoute'

function LoginProbe() {
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  return <p>Tela de login (voltar para {from})</p>
}

function renderAt(url: string) {
  const router = createMemoryRouter(
    [
      { element: <ProtectedRoute />, children: [{ path: '/conta', element: <p>Área privada</p> }] },
      { path: '/login', element: <LoginProbe /> },
    ],
    { initialEntries: [url] },
  )
  render(<RouterProvider router={router} />)
}

describe('ProtectedRoute', () => {
  beforeEach(() => useSessionStore.getState().clearSession())

  it('sem sessão, redireciona para /login guardando a rota de origem', async () => {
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
