import { useSearchParams } from 'react-router'
import styles from './CategoryFilter.module.css'
import { readCategory, withCategory } from './filter-params'
import { useCategories } from './queries'

export function CategoryFilter() {
  const [params, setParams] = useSearchParams()
  const categories = useCategories()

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
