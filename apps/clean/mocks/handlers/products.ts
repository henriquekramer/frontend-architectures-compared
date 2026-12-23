import { http, HttpResponse } from 'msw'
import { db } from '../db'
import { apiUrl, errorResponse, latency } from './utils'

export const productHandlers = [
  http.get(apiUrl('/products'), async ({ request }) => {
    await latency()
    const url = new URL(request.url)
    const items = db.listProducts({
      q: url.searchParams.get('q'),
      category: url.searchParams.get('category'),
    })
    return HttpResponse.json({ items })
  }),

  http.get<{ id: string }>(apiUrl('/products/:id'), async ({ params }) => {
    await latency()
    const product = db.findProduct(params.id)
    if (!product) return errorResponse(404, 'Produto não encontrado')
    return HttpResponse.json(product)
  }),

  http.get(apiUrl('/categories'), async () => {
    await latency()
    return HttpResponse.json({ items: db.listCategories() })
  }),
]
