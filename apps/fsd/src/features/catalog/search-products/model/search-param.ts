const SEARCH_PARAM = 'q'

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
