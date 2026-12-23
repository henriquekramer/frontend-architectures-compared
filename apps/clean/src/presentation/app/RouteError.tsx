import { isRouteErrorResponse, useRouteError } from 'react-router'
import { ErrorState } from '@/presentation/ui'

export function RouteError() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'Erro inesperado'

  return (
    <main style={{ maxWidth: 640, margin: '48px auto', padding: 16 }}>
      <ErrorState title="Algo deu errado" message={message} onRetry={() => window.location.reload()} />
    </main>
  )
}
