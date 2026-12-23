import { toUser, type User, type UserDto } from '@/entities/user'
import { request } from '@/shared/api'
import type { LoginInput } from '../model/login-schema'

type LoginResponseDto = { token: string; user: UserDto }

export async function login(input: LoginInput): Promise<{ token: string; user: User }> {
  const data = await request<LoginResponseDto>('/auth/login', {
    method: 'POST',
    body: input,
    // 401 aqui é "senha errada": resultado esperado do formulário, não sessão expirada.
    handleUnauthorized: false,
  })
  return { token: data.token, user: toUser(data.user) }
}
