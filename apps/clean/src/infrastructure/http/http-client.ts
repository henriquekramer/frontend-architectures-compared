import { ServiceUnavailableError, UnauthorizedError } from '@/application/shared/errors'
import { HttpStatusError } from './http-status-error'

export type HttpClientOptions = {
  baseUrl: string
  getToken: () => string | null
  onUnauthorized: () => void
}

export type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
  query?: Record<string, string | undefined>
  /** Use false quando o 401 é um resultado esperado da tela (ex.: senha errada no login). */
  handleUnauthorized?: boolean
}

export type HttpClient = {
  request<T>(path: string, options?: RequestOptions): Promise<T>
}

/**
 * Cada chamada cria um cliente com as próprias dependências, recebidas da composition root.
 * Não há estado global: dois clientes (por exemplo, em dois testes) não interferem um no outro.
 */
export function createHttpClient({ baseUrl, getToken, onUnauthorized }: HttpClientOptions): HttpClient {
  async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const { method = 'GET', body, query, handleUnauthorized = true } = options

    const headers = new Headers({ Accept: 'application/json' })
    if (body !== undefined) headers.set('Content-Type', 'application/json')
    const token = getToken()
    if (token) headers.set('Authorization', `Bearer ${token}`)

    let response: Response
    try {
      response = await fetch(buildUrl(baseUrl, path, query), {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      })
    } catch {
      throw new ServiceUnavailableError('Falha de rede')
    }

    if (response.status === 401 && handleUnauthorized) {
      onUnauthorized()
      throw new UnauthorizedError(await readErrorMessage(response))
    }
    if (response.status >= 500) throw new ServiceUnavailableError(await readErrorMessage(response))
    if (!response.ok) throw new HttpStatusError(response.status, await readErrorMessage(response))
    if (response.status === 204) return undefined as T
    return (await response.json()) as T
  }

  return { request }
}

function buildUrl(baseUrl: string, path: string, query?: Record<string, string | undefined>) {
  const url = `${baseUrl}${path}`
  if (!query) return url
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value) params.set(key, value)
  }
  const search = params.toString()
  return search ? `${url}?${search}` : url
}

async function readErrorMessage(response: Response) {
  try {
    const data = (await response.json()) as { message?: unknown }
    if (typeof data.message === 'string') return data.message
  } catch {
    // corpo vazio ou não-JSON: cai na mensagem genérica
  }
  return `Erro ${response.status}`
}
