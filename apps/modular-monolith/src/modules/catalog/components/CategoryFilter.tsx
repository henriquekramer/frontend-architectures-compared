import { useSearchParams } from 'react-router'
import { useCategoriesQuery } from '../api/product.queries'
import { readCategory, withCategory } from '../model/search-params'
import styles from './CategoryFilter.module.css'

export function CategoryFilter() {
  const [params, setParams] = useSearchParams()
  const categories = useCategoriesQuery()

  return (
    <label className={styles.filter}>
      <span>Categoria</span>
      <select
        className={styles.select}
        value={readCategory(params)}
        disabled={categories.isPending}
        onChange={(event) => setParams(withCategory(params, event.target.value))}
      >
        <option value="">Todas</option>
        {categories.data?.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>
    </label>
  )
}
