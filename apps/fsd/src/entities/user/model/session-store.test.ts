import { beforeEach, describe, expect, it } from 'vitest'
import { getSessionToken, selectIsAuthenticated, useSessionStore } from './session-store'

const user = { id: 'u-01', name: 'Pessoa Demo', email: 'demo@mini-loja.test' }

describe('session store', () => {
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

  it('limpa a sessão', () => {
    useSessionStore.getState().setSession({ token: 't', user })
    useSessionStore.getState().clearSession()

    expect(getSessionToken()).toBeNull()
    expect(useSessionStore.getState().user).toBeNull()
  })
})
