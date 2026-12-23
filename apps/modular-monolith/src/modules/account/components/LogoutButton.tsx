import { Button } from '@/shared/ui'
import { useLogout } from '../model/use-logout'

export function LogoutButton() {
  const logout = useLogout()
  return (
    <Button variant="ghost" onClick={() => void logout()}>
      Sair
    </Button>
  )
}
