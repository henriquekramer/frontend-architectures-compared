export type UserDto = {
  id: string
  name: string
  email: string
}

export type LoginResponseDto = {
  token: string
  user: UserDto
}
