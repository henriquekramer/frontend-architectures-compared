import type { SessionStorage } from '@/application/account/ports'
import type { Clock } from '@/application/shared/clock'
import type { UseCases } from '@/application/use-cases'
import { ZustandSessionStorage } from '@/infrastructure/account/zustand-session-storage'
import { systemClock } from '@/infrastructure/clock/system-clock'
import { env } from '@/infrastructure/config/env'
import { createHttpClient } from '@/infrastructure/http/http-client'
import { composeAccount } from './compose-account'
import { composeCatalog } from './compose-catalog'
import { composeCheckout } from './compose-checkout'

export type ComposeOverrides = {
  clock?: Clock
  sessionStorage?: SessionStorage
  baseUrl?: string
}

/**
 * Composition root: o único lugar que conhece a aplicação e a infraestrutura ao mesmo tempo.
 * Cria a infraestrutura comum e entrega cada grupo ao compose da squad dona.
 * As substituições existem para os testes (relógio fixo, sessão em memória).
 */
export function compose(overrides: ComposeOverrides = {}): UseCases {
  const clock = overrides.clock ?? systemClock
  const sessionStorage = overrides.sessionStorage ?? new ZustandSessionStorage()
  const http = createHttpClient({
    baseUrl: overrides.baseUrl ?? env.apiUrl,
    getToken: () => sessionStorage.get()?.token ?? null,
    // 401 num endpoint autenticado: a sessão acabou. Quem redireciona é o guard da presentation.
    onUnauthorized: () => sessionStorage.clear(),
  })

  return {
    catalog: composeCatalog({ http }),
    ...composeCheckout({ http, clock }),
    account: composeAccount({ http, sessionStorage }),
  }
}
