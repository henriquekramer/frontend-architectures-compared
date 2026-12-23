import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export type Theme = 'light' | 'dark'

type ThemeState = {
  theme: Theme
  toggleTheme: () => void
}

/**
 * Exceção deliberada (ADR 0006): preferência visual, sem regra de negócio.
 * Fica só na presentation, sem port e sem caso de uso.
 */
export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'light',
      toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
    }),
    { name: 'mini-loja:theme', storage: createJSONStorage(() => localStorage) },
  ),
)
