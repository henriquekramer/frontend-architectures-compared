import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest'
import { db } from './mocks/db'
import { server } from './mocks/node'
import { useAppliedCouponStore } from './src/presentation/cart/applied-coupon-store'

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))

beforeEach(() => {
  db.reset()
  // Testes com ambiente node (ex.: eslint.config.test.ts) não têm localStorage.
  if (typeof localStorage !== 'undefined') localStorage.clear()
  useAppliedCouponStore.setState({ coupon: null })
})

afterEach(() => {
  cleanup()
  server.resetHandlers()
})

afterAll(() => server.close())
