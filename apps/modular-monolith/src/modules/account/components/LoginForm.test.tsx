import { renderWithAppContext } from '@test/render-with-app-context'
import { screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useSessionStore } from '../model/session-store'
import { LoginForm } from './LoginForm'

describe('LoginForm', () => {
  beforeEach(() => useSessionStore.getState().clearSession())

  it('valida os campos antes de chamar a API', async () => {
    const { user } = renderWithAppContext(<LoginForm />)

    await user.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(screen.getByText('Informe um e-mail válido')).toBeInTheDocument()
    expect(screen.getByText('A senha deve ter pelo menos 6 caracteres')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('mostra o erro de credencial no formulário e não grava sessão', async () => {
    const { user } = renderWithAppContext(<LoginForm />)

    await user.type(screen.getByLabelText('E-mail'), 'demo@mini-loja.test')
    await user.type(screen.getByLabelText('Senha'), 'errada123')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha inválidos')
    expect(useSessionStore.getState().token).toBeNull()
  })

  it('grava a sessão e chama onSuccess com credenciais válidas', async () => {
    const onSuccess = vi.fn()
    const { user } = renderWithAppContext(<LoginForm onSuccess={onSuccess} />)

    await user.type(screen.getByLabelText('E-mail'), '  demo@mini-loja.test  ')
    await user.type(screen.getByLabelText('Senha'), 'demo1234')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))

    await waitFor(() => expect(onSuccess).toHaveBeenCalledOnce())
    expect(useSessionStore.getState().token).toBe('demo-token.u-01')
    expect(useSessionStore.getState().user?.name).toBe('Pessoa Demo')
  })
})
