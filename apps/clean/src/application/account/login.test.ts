import { InMemoryAuthGateway, demoCredentials, demoSession } from '@test/fakes/in-memory-auth-gateway'
import { InMemorySessionStorage } from '@test/fakes/in-memory-session-storage'
import { describe, expect, it, vi } from 'vitest'
import { endSession } from './end-session'
import { InvalidCredentialsError } from './errors'
import { login } from './login'
import { subscribeSession } from './session'

function setup() {
  const sessionStorage = new InMemorySessionStorage()
  const authGateway = new InMemoryAuthGateway([{ credentials: demoCredentials, session: demoSession }])
  return { sessionStorage, login: login({ authGateway, sessionStorage }) }
}

describe('login', () => {
  it('com credenciais válidas, grava a sessão e a devolve', async () => {
    const { login: signIn, sessionStorage } = setup()
    await expect(signIn(demoCredentials)).resolves.toEqual(demoSession)
    expect(sessionStorage.get()).toEqual(demoSession)
  })

  it('com credenciais inválidas, propaga InvalidCredentialsError e não grava nada', async () => {
    const { login: signIn, sessionStorage } = setup()
    await expect(signIn({ ...demoCredentials, password: 'errada123' })).rejects.toBeInstanceOf(InvalidCredentialsError)
    expect(sessionStorage.get()).toBeNull()
  })
})

describe('endSession', () => {
  it('limpa a sessão e avisa quem está inscrito', () => {
    const sessionStorage = new InMemorySessionStorage(demoSession)
    const listener = vi.fn()
    subscribeSession({ sessionStorage })(listener)

    endSession({ sessionStorage })()

    expect(sessionStorage.get()).toBeNull()
    expect(listener).toHaveBeenCalledOnce()
  })
})
