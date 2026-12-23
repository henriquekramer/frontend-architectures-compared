import { endSession } from '@/application/account/end-session'
import { getCurrentUser } from '@/application/account/get-current-user'
import { login } from '@/application/account/login'
import type { SessionStorage } from '@/application/account/ports'
import { getSession, subscribeSession } from '@/application/account/session'
import type { AccountUseCases } from '@/application/account/use-cases'
import { HttpAuthGateway } from '@/infrastructure/account/http-auth-gateway'
import { HttpUserRepository } from '@/infrastructure/account/http-user-repository'
import type { HttpClient } from '@/infrastructure/http/http-client'

/** Squad Conta: login, sessão e /me. */
export function composeAccount({
  http,
  sessionStorage,
}: {
  http: HttpClient
  sessionStorage: SessionStorage
}): AccountUseCases {
  const authGateway = new HttpAuthGateway(http)
  const userRepository = new HttpUserRepository(http)
  return {
    login: login({ authGateway, sessionStorage }),
    endSession: endSession({ sessionStorage }),
    getSession: getSession({ sessionStorage }),
    subscribeSession: subscribeSession({ sessionStorage }),
    getCurrentUser: getCurrentUser({ userRepository }),
  }
}
