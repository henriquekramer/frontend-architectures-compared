import type { UserRepository } from '@/application/account/ports'
import type { HttpClient } from '../http/http-client'
import type { UserDto } from './user.dto'
import { toUser } from './user.mapper'

export class HttpUserRepository implements UserRepository {
  private readonly http: HttpClient

  constructor(http: HttpClient) {
    this.http = http
  }

  async getCurrent() {
    return toUser(await this.http.request<UserDto>('/me'))
  }
}
