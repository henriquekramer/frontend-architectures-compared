export type CouponDto = {
  code: string
  kind: 'percentage' | 'fixed'
  percent?: number
  amount_in_cents?: number
  minimum_in_cents?: number
  category_id?: string
  /** ISO 8601 */
  expires_at?: string
}
