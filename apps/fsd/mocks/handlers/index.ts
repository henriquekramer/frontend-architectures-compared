import { authHandlers } from './auth'
import { cartHandlers } from './cart'
import { productHandlers } from './products'

export const handlers = [...productHandlers, ...cartHandlers, ...authHandlers]
