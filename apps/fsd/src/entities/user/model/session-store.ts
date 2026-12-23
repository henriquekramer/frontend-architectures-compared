import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { User } from './types'

type SessionState = {
  token: string | null
  user: User | null
  setSession: (session: { token: string; user: User }) => void
  clearSession: () => void
}

/** Estado do cliente: a sessão persiste entre reloads. Os dados "vivos" do usuário vêm de useMeQuery. */
export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setSession: ({ token, user }) => set({ token, user }),
      clearSession: () => set({ token: null, user: null }),
    }),
    {
      name: 'mini-loja:session',
      storage: createJSONStorage(() => localStorage),
      partialize: ({ token, user }) => ({ token, user }),
    },
  ),
)

export const selectIsAuthenticated = (state: SessionState) => state.token !== null

/** Para código fora do React (ex.: o cliente HTTP configurado no app). */
export const getSessionToken = () => useSessionStore.getState().token
