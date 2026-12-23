import { describe, expect, it, vi } from 'vitest'
import { ZustandSessionStorage } from './zustand-session-storage'

const session = {
  token: 'demo-token.u-01',
  user: { id: 'u-01', name: 'Pessoa Demo', email: 'demo@mini-loja.test' },
}

describe('ZustandSessionStorage', () => {
  it('começa sem sessão', () => {
    expect(new ZustandSessionStorage('test:session').get()).toBeNull()
  })

  it('grava, persiste no localStorage e sobrevive a um reload (nova instância)', () => {
    new ZustandSessionStorage('test:session').save(session)

    expect(localStorage.getItem('test:session')).toContain('demo-token.u-01')
    expect(new ZustandSessionStorage('test:session').get()).toEqual(session)
  })

  it('limpa a sessão e avisa quem está inscrito', () => {
    const storage = new ZustandSessionStorage('test:session')
    storage.save(session)
    const listener = vi.fn()
    const unsubscribe = storage.subscribe(listener)

    storage.clear()
    unsubscribe()
    storage.save(session)

    expect(listener).toHaveBeenCalledOnce()
    expect(new ZustandSessionStorage('test:session').get()).toEqual(session)
  })
})
