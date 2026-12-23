import type { AuthGateway, SessionStorage } from './ports'
import type { AccountUseCases } from './use-cases'

export const login =
  ({ authGateway, sessionStorage }: { authGateway: AuthGateway; sessionStorage: SessionStorage }): AccountUseCases['login'] =>
  async (credentials) => {
    const session = await authGateway.login(credentials)
    sessionStorage.save(session)
    return session
  }
