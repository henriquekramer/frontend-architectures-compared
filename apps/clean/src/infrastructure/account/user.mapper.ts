import type { User } from '@/domain/account/user'
import type { UserDto } from './user.dto'

/** Hoje os formatos coincidem; o mapper é o ponto único para quando o backend mudar. */
export function toUser(dto: UserDto): User {
  return { id: dto.id, name: dto.name, email: dto.email }
}
