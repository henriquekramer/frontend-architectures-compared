import { createTestQueryClient } from '@test/render-with-app-context'
import { beforeEach, describe, expect, it } from 'vitest'
import { meQueries } from '../api/me.queries'
import { endSession, getSessionToken } from './session'
import { selectIsAuthenticated, useSessionStore } from './session-store'

const user = { id: 'u-01', name: 'Pessoa Demo', email: 'demo@mini-loja.test' }

describe('sessão', () => {
  beforeEach(() => useSessionStore.getState().clearSession())

  it('começa sem sessão', () => {
    expect(selectIsAuthenticated(useSessionStore.getState())).toBe(false)
    expect(getSessionToken()).toBeNull()
  })

  it('grava a sessão e persiste no localStorage', () => {
    useSessionStore.getState().setSession({ token: 'demo-token.u-01', user })

    expect(selectIsAuthenticated(useSessionStore.getState())).toBe(true)
    expect(getSessionToken()).toBe('demo-token.u-01')
    expect(useSessionStore.getState().user).toEqual(user)
    expect(localStorage.getItem('mini-loja:session')).toContain('demo-token.u-01')
  })

  it('endSession limpa a sessão e remove o /me do cache', () => {
    const queryClient = createTestQueryClient()
    queryClient.setQueryData(meQueries.me().queryKey, user)
    useSessionStore.getState().setSession({ token: 't', user })

    endSession(queryClient)

    expect(getSessionToken()).toBeNull()
    expect(useSessionStore.getState().user).toBeNull()
    expect(queryClient.getQueryData(meQueries.me().queryKey)).toBeUndefined()
  })
})
