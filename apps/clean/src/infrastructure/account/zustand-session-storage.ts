import { createJSONStorage, persist } from 'zustand/middleware'
import { createStore, type StoreApi } from 'zustand/vanilla'
import type { SessionStorage } from '@/application/account/ports'
import type { Session } from '@/domain/account/session'

type SessionState = { session: Session | null }

/**
 * Adapter do port SessionStorage. O Zustand aqui é detalhe de implementação:
 * a presentation nunca o vê, e um adapter com localStorage e uma lista de listeners faria o mesmo.
 * O persist com localStorage reidrata de forma síncrona na criação da store.
 */
export class ZustandSessionStorage implements SessionStorage {
  private readonly store: StoreApi<SessionState>

  constructor(storageKey = 'mini-loja:session') {
    this.store = createStore<SessionState>()(
      persist((): SessionState => ({ session: null }), {
        name: storageKey,
        storage: createJSONStorage(() => localStorage),
      }),
    )
  }

  get() {
    return this.store.getState().session
  }

  save(session: Session) {
    this.store.setState({ session })
  }

  clear() {
    this.store.setState({ session: null })
  }

  subscribe(listener: () => void) {
    return this.store.subscribe(() => listener())
  }
}
