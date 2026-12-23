import { InvalidCredentialsError } from '@/application/account/errors'
import type { AuthGateway, Credentials } from '@/application/account/ports'
import type { HttpClient } from '../http/http-client'
import { isHttpStatus } from '../http/http-status-error'
import type { LoginResponseDto } from './user.dto'
import { toUser } from './user.mapper'

export class HttpAuthGateway implements AuthGateway {
  private readonly http: HttpClient

  constructor(http: HttpClient) {
    this.http = http
  }

  async login(credentials: Credentials) {
    try {
      // O 401 aqui é resultado esperado da tela (senha errada), não sessão expirada.
      const dto = await this.http.request<LoginResponseDto>('/auth/login', {
        method: 'POST',
        body: credentials,
        handleUnauthorized: false,
      })
      return { token: dto.token, user: toUser(dto.user) }
    } catch (error) {
      if (isHttpStatus(error, 401)) throw new InvalidCredentialsError()
      throw error
    }
  }
}
