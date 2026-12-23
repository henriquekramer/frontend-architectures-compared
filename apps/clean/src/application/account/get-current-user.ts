import type { UserRepository } from './ports'
import type { AccountUseCases } from './use-cases'

export const getCurrentUser =
  ({ userRepository }: { userRepository: UserRepository }): AccountUseCases['getCurrentUser'] =>
  () =>
    userRepository.getCurrent()
