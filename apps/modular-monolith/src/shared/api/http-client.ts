import { env } from '@/shared/config'
import { ApiError } from './api-error'

type HttpClientConfig = {
  getToken: () => string | null
  onUnauthorized: () => void
}

/**
 * Inversão de dependência: shared não pode importar módulos (docs/adr/0006-inversao-de-dependencia-no-http.md).
 * Quem sabe de onde vem o token e o que fazer num 401 é o shell (app), que chama configureHttpClient no bootstrap.
 */
let config: HttpClientConfig = {
  getToken: () => null,
  onUnauthorized: () => {},
}

export function configureHttpClient(next: HttpClientConfig) {
  config = next
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
  query?: Record<string, string | undefined>
  /** Use false quando o 401 é um resultado esperado da tela (ex.: senha errada no login). */
  handleUnauthorized?: boolean
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, query, handleUnauthorized = true } = options

  const headers = new Headers({ Accept: 'application/json' })
  if (body !== undefined) headers.set('Content-Type', 'application/json')
  const token = config.getToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)

  let response: Response
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'Não foi possível conectar ao servidor.')
  }

  if (response.status === 401 && handleUnauthorized) config.onUnauthorized()
  if (!response.ok) throw new ApiError(response.status, await readErrorMessage(response))
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

function buildUrl(path: string, query?: Record<string, string | undefined>) {
  const url = `${env.apiUrl}${path}`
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
