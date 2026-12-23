import { useEffect, type ReactNode } from 'react'
import { useThemeStore } from '@/features/toggle-theme'

/** Aplica o tema escolhido (features/toggle-theme) aos tokens de shared/ui via data-theme. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useThemeStore((state) => state.theme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  return children
}
