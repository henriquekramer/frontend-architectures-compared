import type { SessionStorage } from './ports'
import type { AccountUseCases } from './use-cases'

/** Logout é só no cliente: não há endpoint. */
export const endSession =
  ({ sessionStorage }: { sessionStorage: SessionStorage }): AccountUseCases['endSession'] =>
  () =>
    sessionStorage.clear()
