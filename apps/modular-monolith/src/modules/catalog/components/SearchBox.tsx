import type { FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { paths } from '@/shared/routes'
import { Button, Input } from '@/shared/ui'
import { readSearchTerm, withSearchTerm } from '../model/search-params'
import styles from './SearchBox.module.css'

/**
 * Exportado pela API pública: o shell o encaixa no header.
 * De qualquer página, envia para o catálogo com ?q=, preservando os outros params (ex.: a categoria).
 */
export function SearchBox() {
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
