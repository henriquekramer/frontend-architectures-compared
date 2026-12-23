/** Busca e filtro vivem na URL: dá para compartilhar o link e o voltar do navegador funciona. */
const SEARCH_PARAM = 'q'
const CATEGORY_PARAM = 'category'

export function readSearchTerm(params: URLSearchParams): string {
  return params.get(SEARCH_PARAM)?.trim() ?? ''
}

/** Retorna uma cópia: nunca muta os params recebidos. */
export function withSearchTerm(params: URLSearchParams, term: string): URLSearchParams {
  const next = new URLSearchParams(params)
  const trimmed = term.trim()
  if (trimmed) next.set(SEARCH_PARAM, trimmed)
  else next.delete(SEARCH_PARAM)
  return next
}

export function readCategory(params: URLSearchParams): string {
  return params.get(CATEGORY_PARAM) ?? ''
}

/** Retorna uma cópia: nunca muta os params recebidos. */
export function withCategory(params: URLSearchParams, categoryId: string): URLSearchParams {
  const next = new URLSearchParams(params)
  if (categoryId) next.set(CATEGORY_PARAM, categoryId)
  else next.delete(CATEGORY_PARAM)
  return next
}
