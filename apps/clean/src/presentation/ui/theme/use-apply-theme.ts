import { useEffect } from 'react'
import { useThemeStore } from './theme-store'

/** Aplica o tema escolhido aos tokens (tokens.css) pelo atributo data-theme do <html>. */
export function useApplyTheme() {
  const theme = useThemeStore((state) => state.theme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])
}
