import { queryOptions, useQuery } from '@tanstack/react-query'
import { request } from '@/shared/api'
import { useSessionStore } from '../model/session-store'
import type { UserDto } from './user.dto'
import { toUser } from './user.mapper'

export const userQueries = {
  me: () =>
    queryOptions({
      queryKey: ['user', 'me'] as const,
      queryFn: async () => toUser(await request<UserDto>('/me')),
    }),
}

export function useMeQuery() {
  const token = useSessionStore((state) => state.token)
  return useQuery({ ...userQueries.me(), enabled: token !== null })
}
