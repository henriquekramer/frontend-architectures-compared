import { InvalidCredentialsError } from '@/application/account/errors'
import type { AuthGateway, Credentials } from '@/application/account/ports'
import type { Session } from '@/domain/account/session'

export const demoCredentials: Credentials = { email: 'demo@mini-loja.test', password: 'demo1234' }

export const demoSession: Session = {
  token: 'demo-token.u-01',
  user: { id: 'u-01', name: 'Pessoa Demo', email: 'demo@mini-loja.test' },
}

type Account = { credentials: Credentials; session: Session }

export class InMemoryAuthGateway implements AuthGateway {
  private readonly accounts: Account[]

  constructor(accounts: Account[]) {
    this.accounts = accounts
  }

  async login({ email, password }: Credentials) {
    const account = this.accounts.find(
      ({ credentials }) => credentials.email === email && credentials.password === password,
    )
    if (!account) throw new InvalidCredentialsError()
    return account.session
  }
}
