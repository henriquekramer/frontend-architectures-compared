import { http, HttpResponse } from 'msw'
import { db } from '../db'
import { apiUrl, errorResponse, isValidQuantity, latency } from './utils'

type AddBody = { product_id?: unknown; quantity?: unknown }
type PatchBody = { quantity?: unknown }

export const cartHandlers = [
  http.get(apiUrl('/cart'), async () => {
    await latency()
    return HttpResponse.json(db.cartDto())
  }),

  http.post<never, AddBody>(apiUrl('/cart/items'), async ({ request }) => {
    await latency()
    const body = await request.json()
    const quantity = body.quantity ?? 1
    if (typeof body.product_id !== 'string') return errorResponse(400, 'Produto inválido')
    if (!isValidQuantity(quantity)) return errorResponse(400, 'Quantidade inválida')
    if (!db.addToCart(body.product_id, quantity)) return errorResponse(404, 'Produto não encontrado')
    return HttpResponse.json(db.cartDto())
  }),

  http.patch<{ productId: string }, PatchBody>(apiUrl('/cart/items/:productId'), async ({ params, request }) => {
    await latency()
    const { quantity } = await request.json()
    if (!isValidQuantity(quantity)) return errorResponse(400, 'Quantidade inválida')
    if (!db.setCartQuantity(params.productId, quantity)) return errorResponse(404, 'Item não está no carrinho')
    return HttpResponse.json(db.cartDto())
  }),

  http.delete<{ productId: string }>(apiUrl('/cart/items/:productId'), async ({ params }) => {
    await latency()
    if (!db.removeFromCart(params.productId)) return errorResponse(404, 'Item não está no carrinho')
    return HttpResponse.json(db.cartDto())
  }),
]
