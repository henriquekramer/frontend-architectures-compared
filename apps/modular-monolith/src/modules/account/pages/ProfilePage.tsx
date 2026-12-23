import { ErrorState, Spinner } from '@/shared/ui'
import { useMeQuery } from '../api/me.queries'
import { LogoutButton } from '../components/LogoutButton'
import { UserAvatar } from '../components/UserAvatar'

export function ProfilePage() {
  return (
    <>
      <h1>Minha conta</h1>
      <ProfileDetails />
      <LogoutButton />
    </>
  )
}

/** Dados vindos do servidor (/me), não da store de sessão: estado do servidor vs estado do cliente. */
function ProfileDetails() {
  const me = useMeQuery()

  if (me.isPending) return <Spinner label="Carregando dados da conta" />
  if (me.isError) return <ErrorState message={me.error.message} onRetry={() => void me.refetch()} />

  return (
    <dl>
      <dt>Nome</dt>
      <dd>
        <UserAvatar name={me.data.name} />
      </dd>
      <dt>E-mail</dt>
      <dd>{me.data.email}</dd>
    </dl>
  )
}
