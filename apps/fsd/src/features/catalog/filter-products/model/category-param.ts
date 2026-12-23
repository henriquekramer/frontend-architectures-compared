const CATEGORY_PARAM = 'category'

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
