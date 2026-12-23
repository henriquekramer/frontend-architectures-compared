import { Link } from 'react-router'
import { UserMenu } from '@/presentation/account/UserMenu'
import { CartBadge } from '@/presentation/cart/CartBadge'
import { SearchBox } from '@/presentation/catalog/SearchBox'
import { ThemeToggle } from '@/presentation/ui/theme/ThemeToggle'
import { paths } from '../paths'
import styles from './Header.module.css'

/**
 * Ponto de composição entre as squads: busca (Catálogo), mini-carrinho (Checkout),
 * usuário (Conta) e tema (Plataforma). Por juntar todas, o header é da Plataforma.
 */
export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.content}>
        <Link to={paths.catalog()} className={styles.logo}>
          Mini Loja
        </Link>
        <SearchBox />
        <nav className={styles.nav} aria-label="Principal">
          <CartBadge />
          <UserMenu />
          <ThemeToggle />
        </nav>
      </div>
    </header>
  )
}
