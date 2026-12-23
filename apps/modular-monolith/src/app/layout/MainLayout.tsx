import { Outlet } from 'react-router'
import { Header } from './Header'
import styles from './MainLayout.module.css'

export function MainLayout() {
  return (
    <div className={styles.shell}>
      <Header />
      <main className={styles.main}>
        <Outlet />
      </main>
      <footer className={styles.footer}>Mini Loja · demonstração de monolito modular por domínio</footer>
    </div>
  )
}
