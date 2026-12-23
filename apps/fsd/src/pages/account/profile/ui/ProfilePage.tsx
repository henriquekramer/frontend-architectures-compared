import { UserAvatar, useMeQuery } from '@/entities/user'
import { LogoutButton } from '@/features/account/logout'
import { ErrorState, Spinner } from '@/shared/ui'

export function ProfilePage() {
  return (
    <>
      <h1>Minha conta</h1>
      <ProfileDetails />
      <LogoutButton />
    </>
  )
}

/** Dados vindos do servidor (/me), não do store de sessão: ilustra estado do servidor vs do cliente. */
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
