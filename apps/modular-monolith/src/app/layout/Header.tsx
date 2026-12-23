import { Link } from 'react-router'
import { UserMenu } from '@/modules/account'
import { SearchBox } from '@/modules/catalog'
import { CartBadge } from '@/modules/checkout'
import { paths } from '@/shared/routes'
import { ThemeToggle } from '@/shared/theme'
import styles from './Header.module.css'

/**
 * Ponto de composição entre os módulos: busca (catalog), mini-carrinho (checkout),
 * usuário (account) e tema (shared). O header só encaixa as peças que cada módulo exporta;
 * não lê nenhuma store. Por juntar todos os domínios, ele é do shell (Plataforma).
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
