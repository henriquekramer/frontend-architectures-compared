import { useEffect, type ReactNode } from 'react'
import { useThemeStore } from '@/shared/theme'

/** Aplica o tema escolhido (shared/theme) aos tokens CSS via data-theme no <html>. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useThemeStore((state) => state.theme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  return children
}
