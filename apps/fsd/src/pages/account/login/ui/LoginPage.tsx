import { useLocation, useNavigate } from 'react-router'
import { LoginForm } from '@/features/account/auth-by-email'
import { paths } from '@/shared/routes'

type LoginLocationState = { from?: string } | null

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as LoginLocationState)?.from ?? paths.profile()

  return (
    <>
      <h1>Entrar</h1>
      <p>
        Dados de demonstração: <code>demo@mini-loja.test</code> / <code>demo1234</code>
      </p>
      <LoginForm onSuccess={() => navigate(from, { replace: true })} />
    </>
  )
}
