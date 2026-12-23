import { createTestUseCases, renderWithApp } from '@test/render-with-app'
import { screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { LoginForm } from './LoginForm'

function setup(onSuccess?: () => void) {
  const { useCases, sessionStorage } = createTestUseCases()
  return { ...renderWithApp(<LoginForm onSuccess={onSuccess} />, { useCases }), sessionStorage }
}

describe('LoginForm', () => {
  it('valida os campos antes de chamar a API', async () => {
    const { user } = setup()

    await user.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(screen.getByText('Informe um e-mail válido')).toBeInTheDocument()
    expect(screen.getByText('A senha deve ter pelo menos 6 caracteres')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('mostra o erro de credencial no formulário e não grava sessão', async () => {
    const { user, sessionStorage } = setup()

    await user.type(screen.getByLabelText('E-mail'), 'demo@mini-loja.test')
    await user.type(screen.getByLabelText('Senha'), 'errada123')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha inválidos')
    expect(sessionStorage.get()).toBeNull()
  })

  it('grava a sessão e chama onSuccess com credenciais válidas', async () => {
    const onSuccess = vi.fn()
    const { user, sessionStorage } = setup(onSuccess)

    await user.type(screen.getByLabelText('E-mail'), '  demo@mini-loja.test  ')
    await user.type(screen.getByLabelText('Senha'), 'demo1234')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))

    await waitFor(() => expect(onSuccess).toHaveBeenCalledOnce())
    expect(sessionStorage.get()?.token).toBe('demo-token.u-01')
    expect(sessionStorage.get()?.user.name).toBe('Pessoa Demo')
  })
})
