import { http, HttpResponse } from 'msw'
import { db } from '../db'
import { apiUrl, errorResponse, latency } from './utils'

type LoginBody = { email?: unknown; password?: unknown }

const readBearerToken = (request: Request) => {
  const header = request.headers.get('Authorization')
  return header?.startsWith('Bearer ') ? header.slice('Bearer '.length) : null
}

export const authHandlers = [
  http.post<never, LoginBody>(apiUrl('/auth/login'), async ({ request }) => {
    await latency()
    const { email, password } = await request.json()
    const user =
      typeof email === 'string' && typeof password === 'string'
        ? db.findUserByCredentials(email, password)
        : undefined
    if (!user) return errorResponse(401, 'E-mail ou senha inválidos')
    return HttpResponse.json({ token: db.issueToken(user.id), user: db.toUserDto(user) })
  }),

  http.get(apiUrl('/me'), async ({ request }) => {
    await latency()
    const user = db.findUserByToken(readBearerToken(request))
    if (!user) return errorResponse(401, 'Sessão expirada')
    return HttpResponse.json(db.toUserDto(user))
  }),
]
