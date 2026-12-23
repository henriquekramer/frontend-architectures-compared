import { useMutation } from '@tanstack/react-query'
import { request } from '@/shared/api'
import type { LoginInput } from '../model/login-schema'
import { useSessionStore } from '../model/session-store'
import type { User } from '../model/types'
import type { UserDto } from './user.dto'
import { toUser } from './user.mapper'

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

export function useLogin() {
  const setSession = useSessionStore((state) => state.setSession)
  return useMutation({
    mutationFn: login,
    onSuccess: setSession,
  })
}
