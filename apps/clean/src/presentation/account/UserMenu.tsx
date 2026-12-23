import { Link } from 'react-router'
import { paths } from '@/presentation/app/paths'
import { LogoutButton } from './LogoutButton'
import { useSession } from './use-session'
import { UserAvatar } from './UserAvatar'
import styles from './UserMenu.module.css'

/** O header (Plataforma) encaixa este menu sem ler a sessão diretamente. */
export function UserMenu() {
  const session = useSession()

  if (!session) return <Link to={paths.login()}>Entrar</Link>

  return (
    <>
      <Link to={paths.profile()} className={styles.userLink}>
        <UserAvatar name={session.user.name} />
      </Link>
      <LogoutButton />
    </>
  )
}
