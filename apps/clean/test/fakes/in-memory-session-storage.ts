import type { SessionStorage } from '@/application/account/ports'
import type { Session } from '@/domain/account/session'

export class InMemorySessionStorage implements SessionStorage {
  private session: Session | null
  private readonly listeners = new Set<() => void>()

  constructor(initial: Session | null = null) {
    this.session = initial
  }

  get() {
    return this.session
  }

  save(session: Session) {
    this.session = session
    this.notify()
  }

  clear() {
    this.session = null
    this.notify()
  }

  subscribe(listener: () => void) {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  private notify() {
    for (const listener of this.listeners) listener()
  }
}
