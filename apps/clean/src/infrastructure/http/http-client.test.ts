import { RequestFailedError, ServiceUnavailableError, UnauthorizedError } from '@/application/shared/errors'
import { server } from '@mocks/node'
import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { createHttpClient } from './http-client'
import { HttpStatusError } from './http-status-error'

const client = (overrides: Partial<Parameters<typeof createHttpClient>[0]> = {}) =>
  createHttpClient({ baseUrl: '/api', getToken: () => null, onUnauthorized: () => {}, ...overrides })

describe('createHttpClient', () => {
  it('faz GET em {baseUrl}{path} e devolve o JSON', async () => {
    server.use(http.get('/api/ping', () => HttpResponse.json({ ok: true })))
    await expect(client().request<{ ok: boolean }>('/ping')).resolves.toEqual({ ok: true })
  })

  it('envia body como JSON e monta a query codificada, omitindo params vazios', async () => {
    let received: { url: URL; body: unknown } | undefined
    server.use(
      http.post('/api/echo', async ({ request }) => {
        received = { url: new URL(request.url), body: await request.json() }
        return HttpResponse.json({})
      }),
    )

    await client().request('/echo', { method: 'POST', body: { a: 1 }, query: { q: 'café & cia', empty: '', none: undefined } })

    expect(received?.body).toEqual({ a: 1 })
    expect(received?.url.searchParams.get('q')).toBe('café & cia')
    expect(received?.url.searchParams.has('empty')).toBe(false)
    expect(received?.url.searchParams.has('none')).toBe(false)
  })

  it('envia o token no header Authorization', async () => {
    let authorization: string | null = null
    server.use(
      http.get('/api/private', ({ request }) => {
        authorization = request.headers.get('Authorization')
        return HttpResponse.json({})
      }),
    )

    await client({ getToken: () => 'abc' }).request('/private')

    expect(authorization).toBe('Bearer abc')
  })

  it('4xx vira HttpStatusError (um RequestFailedError) com status e mensagem do servidor', async () => {
    server.use(http.get('/api/missing', () => HttpResponse.json({ message: 'Não achei' }, { status: 404 })))

    const error = await client().request('/missing').catch((e: unknown) => e)

    expect(error).toBeInstanceOf(HttpStatusError)
    expect(error).toBeInstanceOf(RequestFailedError)
    expect(error).toMatchObject({ status: 404, message: 'Não achei' })
  })

  it('5xx vira ServiceUnavailableError, com mensagem genérica se o corpo não for JSON', async () => {
    server.use(http.get('/api/boom', () => new HttpResponse('falhou', { status: 500 })))

    const error = await client().request('/boom').catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ServiceUnavailableError)
    expect(error).toMatchObject({ message: 'Erro 500' })
  })

  it('falha de rede vira ServiceUnavailableError', async () => {
    server.use(http.get('/api/down', () => HttpResponse.error()))
    await expect(client().request('/down')).rejects.toBeInstanceOf(ServiceUnavailableError)
  })

  it('401 chama onUnauthorized e vira UnauthorizedError', async () => {
    const onUnauthorized = vi.fn()
    server.use(http.get('/api/me-test', () => HttpResponse.json({ message: 'Sessão expirada' }, { status: 401 })))

    await expect(client({ onUnauthorized }).request('/me-test')).rejects.toBeInstanceOf(UnauthorizedError)
    expect(onUnauthorized).toHaveBeenCalledOnce()
  })

  it('com handleUnauthorized false, o 401 não chama onUnauthorized e chega como HttpStatusError', async () => {
    const onUnauthorized = vi.fn()
    server.use(http.post('/api/login-test', () => HttpResponse.json({ message: 'Senha errada' }, { status: 401 })))

    const error = await client({ onUnauthorized })
      .request('/login-test', { method: 'POST', body: {}, handleUnauthorized: false })
      .catch((e: unknown) => e)

    expect(error).toBeInstanceOf(HttpStatusError)
    expect(error).toMatchObject({ status: 401 })
    expect(onUnauthorized).not.toHaveBeenCalled()
  })
})
