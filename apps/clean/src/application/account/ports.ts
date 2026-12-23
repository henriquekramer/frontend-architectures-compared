import type { Session } from '@/domain/account/session'
import type { User } from '@/domain/account/user'

export type Credentials = { email: string; password: string }

export interface AuthGateway {
  /** Lança InvalidCredentialsError quando o e-mail ou a senha não conferem. */
  login(credentials: Credentials): Promise<Session>
}

export interface UserRepository {
  getCurrent(): Promise<User>
}

/** Onde a sessão fica guardada. `subscribe` existe para a presentation reagir a mudanças. */
export interface SessionStorage {
  get(): Session | null
  save(session: Session): void
  clear(): void
  subscribe(listener: () => void): () => void
}
