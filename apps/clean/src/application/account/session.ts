import type { SessionStorage } from './ports'
import type { AccountUseCases } from './use-cases'

export const getSession =
  ({ sessionStorage }: { sessionStorage: SessionStorage }): AccountUseCases['getSession'] =>
  () =>
    sessionStorage.get()

export const subscribeSession =
  ({ sessionStorage }: { sessionStorage: SessionStorage }): AccountUseCases['subscribeSession'] =>
  (listener) =>
    sessionStorage.subscribe(listener)
