import { Link } from 'react-router'
import { paths } from '@/shared/routes'
import { useSessionStore } from '../model/session-store'
import { LogoutButton } from './LogoutButton'
import { UserAvatar } from './UserAvatar'
import styles from './UserMenu.module.css'

/** Exportado pela API pública: o shell o encaixa no header, sem ler a sessão diretamente. */
export function UserMenu() {
  const user = useSessionStore((state) => state.user)

  if (!user) return <Link to={paths.login()}>Entrar</Link>

  return (
    <>
      <Link to={paths.profile()} className={styles.userLink}>
        <UserAvatar name={user.name} />
      </Link>
      <LogoutButton />
    </>
  )
}
