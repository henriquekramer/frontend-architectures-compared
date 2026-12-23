import { http, HttpResponse } from 'msw'
import { db } from '../db'
import { apiUrl, errorResponse, latency } from './utils'

export const couponHandlers = [
  http.get<{ code: string }>(apiUrl('/coupons/:code'), async ({ params }) => {
    await latency()
    const coupon = db.findCoupon(params.code)
    if (!coupon) return errorResponse(404, 'Cupom não encontrado')
    return HttpResponse.json(coupon)
  }),
]
