import type { FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { paths } from '@/shared/routes'
import { Button, Input } from '@/shared/ui'
import { readSearchTerm, withSearchTerm } from '../model/search-param'
import styles from './SearchProductsForm.module.css'

/** A busca vive no header: de qualquer página, envia para o catálogo com ?q=. */
export function SearchProductsForm() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const current = readSearchTerm(params)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const term = String(new FormData(event.currentTarget).get('q') ?? '')
    navigate({ pathname: paths.catalog(), search: withSearchTerm(params, term).toString() })
  }

  return (
    <form role="search" onSubmit={handleSubmit} className={styles.form}>
      {/* key: quando a URL muda (voltar/avançar), o campo reinicia com o termo atual */}
      <Input
        key={current}
        name="q"
        type="search"
        label="Buscar produtos"
        hideLabel
        placeholder="Buscar produtos"
        defaultValue={current}
        className={styles.input}
      />
      <Button type="submit" variant="secondary">
        Buscar
      </Button>
    </form>
  )
}
