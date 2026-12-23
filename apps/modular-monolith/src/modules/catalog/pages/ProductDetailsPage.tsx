import { Link, useParams } from 'react-router'
import { paths } from '@/shared/routes'
import { ProductInfo } from '../components/ProductInfo'

export function ProductDetailsPage() {
  const { id = '' } = useParams()
  return (
    <>
      <Link to={paths.catalog()}>← Voltar ao catálogo</Link>
      <ProductInfo productId={id} />
    </>
  )
}
