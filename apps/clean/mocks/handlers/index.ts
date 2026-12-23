import { authHandlers } from './auth'
import { cartHandlers } from './cart'
import { couponHandlers } from './coupons'
import { productHandlers } from './products'

export const handlers = [...productHandlers, ...cartHandlers, ...couponHandlers, ...authHandlers]
