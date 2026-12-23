import { demoSession } from '@test/fakes/in-memory-auth-gateway'
import { InMemorySessionStorage } from '@test/fakes/in-memory-session-storage'
import { createTestUseCases, renderRoutes } from '@test/render-with-app'
import { screen } from '@testing-library/react'
import { useLocation } from 'react-router'
import { describe, expect, it } from 'vitest'
import type { Session } from '@/domain/account/session'
import { RequireAuth } from './RequireAuth'

function LoginProbe() {
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  return <p>Tela de login (voltar para {from})</p>
}

function renderAt(url: string, session: Session | null = null) {
  const { useCases } = createTestUseCases({ sessionStorage: new InMemorySessionStorage(session) })
  renderRoutes(
    [
      { element: <RequireAuth />, children: [{ path: '/conta', element: <p>Área privada</p> }] },
      { path: '/login', element: <LoginProbe /> },
    ],
    { route: url, useCases },
  )
}

describe('RequireAuth', () => {
  it('sem sessão, redireciona para /login guardando a rota de origem', async () => {
    renderAt('/conta?aba=dados')

    expect(await screen.findByText('Tela de login (voltar para /conta?aba=dados)')).toBeInTheDocument()
  })

  it('com sessão, renderiza a rota protegida', async () => {
    renderAt('/conta', demoSession)

    expect(await screen.findByText('Área privada')).toBeInTheDocument()
  })
})
