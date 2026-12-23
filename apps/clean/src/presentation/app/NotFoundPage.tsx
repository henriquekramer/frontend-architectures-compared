import { Link } from 'react-router'
import { EmptyState } from '@/presentation/ui'
import { paths } from './paths'

export function NotFoundPage() {
  return (
    <EmptyState
      title="Página não encontrada"
      description="O endereço acessado não existe."
      action={<Link to={paths.catalog()}>Ir para o catálogo</Link>}
    />
  )
}
