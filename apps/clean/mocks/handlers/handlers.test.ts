import { describe, expect, it } from 'vitest'

type Json = Record<string, unknown>

async function api(path: string, init?: RequestInit) {
  const response = await fetch(`/api${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  return { status: response.status, body: (await response.json()) as Json }
}

const itemsOf = (body: Json) => body.items as Json[]

describe('backend falso', () => {
  it('lista os 12 produtos do seed', async () => {
    const { status, body } = await api('/products')
    expect(status).toBe(200)
    expect(itemsOf(body)).toHaveLength(12)
  })

  it('busca por texto ignorando maiúsculas, acentos e espaços nas pontas', async () => {
    const { body } = await api(`/products?q=${encodeURIComponent('  MECANICO ')}`)
    expect(itemsOf(body).map((p) => p.name)).toEqual(['Teclado mecânico'])
  })

  it('filtra por categoria', async () => {
    const { body } = await api('/products?category=casa')
    expect(itemsOf(body)).toHaveLength(4)
    expect(itemsOf(body).every((p) => p.category_id === 'casa')).toBe(true)
  })

  it('devolve 404 com mensagem para produto inexistente', async () => {
    const { status, body } = await api('/products/nao-existe')
    expect(status).toBe(404)
    expect(body.message).toBe('Produto não encontrado')
  })

  it('carrinho: adiciona, soma, altera, rejeita quantidade inválida e remove', async () => {
    await api('/cart/items', { method: 'POST', body: JSON.stringify({ product_id: 'p-01' }) })
    const added = await api('/cart/items', { method: 'POST', body: JSON.stringify({ product_id: 'p-01' }) })
    expect(itemsOf(added.body)[0]).toMatchObject({ quantity: 2 })

    const changed = await api('/cart/items/p-01', { method: 'PATCH', body: JSON.stringify({ quantity: 5 }) })
    expect(itemsOf(changed.body)[0]).toMatchObject({ quantity: 5 })

    const invalid = await api('/cart/items/p-01', { method: 'PATCH', body: JSON.stringify({ quantity: 0 }) })
    expect(invalid.status).toBe(400)

    const removed = await api('/cart/items/p-01', { method: 'DELETE' })
    expect(itemsOf(removed.body)).toEqual([])

    const again = await api('/cart/items/p-01', { method: 'DELETE' })
    expect(again.status).toBe(404)
  })

  it('carrinho: 404 ao adicionar produto inexistente', async () => {
    const { status } = await api('/cart/items', { method: 'POST', body: JSON.stringify({ product_id: 'nao-existe' }) })
    expect(status).toBe(404)
  })

  it('login: 401 com senha errada; token com credenciais certas; /me exige token', async () => {
    const wrong = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'demo@mini-loja.test', password: 'errada123' }),
    })
    expect(wrong).toEqual({ status: 401, body: { message: 'E-mail ou senha inválidos' } })

    const ok = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: ' Demo@Mini-Loja.test ', password: 'demo1234' }),
    })
    expect(ok.status).toBe(200)
    expect(ok.body.token).toBe('demo-token.u-01')

    const anonymous = await api('/me')
    expect(anonymous.status).toBe(401)

    const me = await api('/me', { headers: { Authorization: `Bearer ${String(ok.body.token)}` } })
    expect(me.body).toEqual({ id: 'u-01', name: 'Pessoa Demo', email: 'demo@mini-loja.test' })
  })

  it('cupom: devolve a definição com o código exato e 404 para código desconhecido', async () => {
    const found = await api('/coupons/BEMVINDO10')
    expect(found).toEqual({
      status: 200,
      body: { code: 'BEMVINDO10', kind: 'percentage', percent: 10, minimum_in_cents: 10000 },
    })

    // quem normaliza o código é o front: o servidor falso compara exatamente
    const lowercase = await api('/coupons/bemvindo10')
    expect(lowercase).toEqual({ status: 404, body: { message: 'Cupom não encontrado' } })
  })

  it('cupom: devolve o cupom vencido com expires_at (quem decide que expirou é o front)', async () => {
    const { status, body } = await api('/coupons/NATAL2025')
    expect(status).toBe(200)
    expect(body.expires_at).toBe('2025-12-26T03:00:00.000Z')
  })
})
