import { Link } from 'react-router'
import { paths } from '@/shared/routes'
import { EmptyState } from '@/shared/ui'

export function NotFoundPage() {
  return (
    <EmptyState
      title="Página não encontrada"
      description="O endereço acessado não existe."
      action={<Link to={paths.catalog()}>Ir para o catálogo</Link>}
    />
  )
}
