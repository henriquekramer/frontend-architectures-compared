import { genericErrorMessage } from '@/presentation/app/error-messages'
import { ErrorState, Spinner } from '@/presentation/ui'
import { LogoutButton } from './LogoutButton'
import { useCurrentUser } from './queries'
import { UserAvatar } from './UserAvatar'

export function ProfilePage() {
  return (
    <>
      <h1>Minha conta</h1>
      <ProfileDetails />
      <LogoutButton />
    </>
  )
}

function ProfileDetails() {
  const me = useCurrentUser()

  if (me.isPending) return <Spinner label="Carregando dados da conta" />
  if (me.isError) return <ErrorState message={genericErrorMessage(me.error)} onRetry={() => void me.refetch()} />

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
