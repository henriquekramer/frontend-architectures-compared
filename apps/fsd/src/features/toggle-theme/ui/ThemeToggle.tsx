import { Button } from '@/shared/ui'
import { useThemeStore } from '../model/theme-store'

export function ThemeToggle() {
  const theme = useThemeStore((state) => state.theme)
  const toggleTheme = useThemeStore((state) => state.toggleTheme)
  const isLight = theme === 'light'

  return (
    <Button variant="ghost" onClick={toggleTheme} aria-label={`Ativar tema ${isLight ? 'escuro' : 'claro'}`}>
      {isLight ? 'Tema escuro' : 'Tema claro'}
    </Button>
  )
}
