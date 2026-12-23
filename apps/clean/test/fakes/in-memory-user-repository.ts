import type { SessionStorage, UserRepository } from '@/application/account/ports'
import { UnauthorizedError } from '@/application/shared/errors'

/** O "servidor" em memória responde /me com o usuário da sessão atual. */
export class InMemoryUserRepository implements UserRepository {
  private readonly sessionStorage: SessionStorage

  constructor(sessionStorage: SessionStorage) {
    this.sessionStorage = sessionStorage
  }

  async getCurrent() {
    const session = this.sessionStorage.get()
    if (!session) throw new UnauthorizedError('Sem sessão')
    return session.user
  }
}
