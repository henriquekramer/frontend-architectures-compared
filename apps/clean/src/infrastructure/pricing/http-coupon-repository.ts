import type { CouponRepository } from '@/application/pricing/ports'
import type { HttpClient } from '../http/http-client'
import { isHttpStatus } from '../http/http-status-error'
import type { CouponDto } from './coupon.dto'
import { toCoupon } from './coupon.mapper'

export class HttpCouponRepository implements CouponRepository {
  private readonly http: HttpClient

  constructor(http: HttpClient) {
    this.http = http
  }

  async findByCode(code: string) {
    try {
      return toCoupon(await this.http.request<CouponDto>(`/coupons/${encodeURIComponent(code)}`))
    } catch (error) {
      if (isHttpStatus(error, 404)) return null
      throw error
    }
  }
}
