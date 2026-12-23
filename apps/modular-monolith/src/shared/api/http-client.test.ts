import { server } from '@mocks/node'
import { http, HttpResponse } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from './api-error'
import { configureHttpClient, request } from './http-client'

const resetConfig = () => configureHttpClient({ getToken: () => null, onUnauthorized: () => {} })

describe('request', () => {
  afterEach(resetConfig)

  it('faz GET em {apiUrl}{path} e devolve o JSON', async () => {
    server.use(http.get('/api/ping', () => HttpResponse.json({ ok: true })))
    await expect(request<{ ok: boolean }>('/ping')).resolves.toEqual({ ok: true })
  })

  it('envia body como JSON e monta a query codificada, omitindo params vazios', async () => {
    let received: { url: URL; body: unknown } | undefined
    server.use(
      http.post('/api/echo', async ({ request: incoming }) => {
        received = { url: new URL(incoming.url), body: await incoming.json() }
        return HttpResponse.json({})
      }),
    )

    await request('/echo', { method: 'POST', body: { a: 1 }, query: { q: 'café & cia', empty: '', none: undefined } })

    expect(received?.body).toEqual({ a: 1 })
    expect(received?.url.searchParams.get('q')).toBe('café & cia')
    expect(received?.url.searchParams.has('empty')).toBe(false)
    expect(received?.url.searchParams.has('none')).toBe(false)
  })

  it('envia o token configurado no header Authorization', async () => {
    let authorization: string | null = null
    server.use(
      http.get('/api/private', ({ request: incoming }) => {
        authorization = incoming.headers.get('Authorization')
        return HttpResponse.json({})
      }),
    )
    configureHttpClient({ getToken: () => 'abc', onUnauthorized: () => {} })

    await request('/private')

    expect(authorization).toBe('Bearer abc')
  })

  it('converte resposta de erro em ApiError com a mensagem do servidor', async () => {
    server.use(http.get('/api/missing', () => HttpResponse.json({ message: 'Não achei' }, { status: 404 })))

    const error = await request('/missing').catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 404, message: 'Não achei' })
  })

  it('usa mensagem genérica quando o corpo de erro não é JSON', async () => {
    server.use(http.get('/api/boom', () => new HttpResponse('falhou', { status: 500 })))

    await expect(request('/boom')).rejects.toMatchObject({ status: 500, message: 'Erro 500' })
  })

  it('converte falha de rede em ApiError com status 0', async () => {
    server.use(http.get('/api/down', () => HttpResponse.error()))

    await expect(request('/down')).rejects.toMatchObject({
      status: 0,
      message: 'Não foi possível conectar ao servidor.',
    })
  })

  it('chama onUnauthorized quando recebe 401', async () => {
    const onUnauthorized = vi.fn()
    configureHttpClient({ getToken: () => 't', onUnauthorized })
    server.use(http.get('/api/me-test', () => HttpResponse.json({ message: 'Sessão expirada' }, { status: 401 })))

    await expect(request('/me-test')).rejects.toMatchObject({ status: 401 })
    expect(onUnauthorized).toHaveBeenCalledOnce()
  })

  it('não chama onUnauthorized quando handleUnauthorized é false (ex.: tela de login)', async () => {
    const onUnauthorized = vi.fn()
    configureHttpClient({ getToken: () => null, onUnauthorized })
    server.use(http.post('/api/login-test', () => HttpResponse.json({ message: 'Senha errada' }, { status: 401 })))

    await expect(request('/login-test', { method: 'POST', body: {}, handleUnauthorized: false })).rejects.toMatchObject({
      status: 401,
      message: 'Senha errada',
    })
    expect(onUnauthorized).not.toHaveBeenCalled()
  })
})
