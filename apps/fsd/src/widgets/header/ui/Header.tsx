import { Link } from 'react-router'
import { CartBadge } from '@/entities/cart'
import { UserAvatar, useSessionStore } from '@/entities/user'
import { LogoutButton } from '@/features/account/logout'
import { SearchProductsForm } from '@/features/catalog/search-products'
import { ThemeToggle } from '@/features/toggle-theme'
import { paths } from '@/shared/routes'
import styles from './Header.module.css'

/**
 * Ponto de composição entre squads: busca (Catálogo), mini-carrinho (Checkout),
 * usuário e logout (Conta) e tema (Plataforma). Por isso o header pertence à Plataforma.
 */
export function Header() {
  const user = useSessionStore((state) => state.user)

  return (
    <header className={styles.header}>
      <div className={styles.content}>
        <Link to={paths.catalog()} className={styles.logo}>
          Mini Loja
        </Link>
        <SearchProductsForm />
        <nav className={styles.nav} aria-label="Principal">
          <CartBadge />
          {user ? (
            <>
              <Link to={paths.profile()} className={styles.userLink}>
                <UserAvatar name={user.name} />
              </Link>
              <LogoutButton />
            </>
          ) : (
            <Link to={paths.login()}>Entrar</Link>
          )}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  )
}
