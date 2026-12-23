import type { Session } from '@/domain/account/session'
import type { User } from '@/domain/account/user'
import type { Credentials } from './ports'

export type AccountUseCases = {
  login: (credentials: Credentials) => Promise<Session>
  endSession: () => void
  getSession: () => Session | null
  subscribeSession: (listener: () => void) => () => void
  getCurrentUser: () => Promise<User>
}
