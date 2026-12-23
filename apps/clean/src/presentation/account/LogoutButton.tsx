import { Button } from '@/presentation/ui'
import { useLogout } from './use-logout'

export function LogoutButton() {
  const logout = useLogout()
  return (
    <Button variant="ghost" onClick={() => void logout()}>
      Sair
    </Button>
  )
}
