import { useMutation } from '@tanstack/react-query'
import { request } from '@/shared/api'
import type { CartDto } from './cart.dto'
import { toCart } from './cart.mapper'
import { useSetCartCache } from './cart.queries'

const itemPath = (productId: string) => `/cart/items/${encodeURIComponent(productId)}`

/**
 * Todas as mutations do carrinho rodam em fila (mesmo scope). Cada resposta traz o carrinho
 * inteiro e é gravada no cache: em paralelo, uma resposta que chegasse fora de ordem
 * sobrescreveria o carrinho com uma versão velha.
 */
const cartScope = { id: 'cart' }

async function addToCart(productId: string, quantity = 1) {
  const dto = await request<CartDto>('/cart/items', { method: 'POST', body: { product_id: productId, quantity } })
  return toCart(dto)
}

async function changeCartQuantity(productId: string, quantity: number) {
  const dto = await request<CartDto>(itemPath(productId), { method: 'PATCH', body: { quantity } })
  return toCart(dto)
}

async function removeFromCart(productId: string) {
  const dto = await request<CartDto>(itemPath(productId), { method: 'DELETE' })
  return toCart(dto)
}

export function useAddToCart() {
  const setCartCache = useSetCartCache()
  return useMutation({
    mutationFn: (productId: string) => addToCart(productId),
    onSuccess: setCartCache,
    scope: cartScope,
  })
}

export function useChangeCartQuantity() {
  const setCartCache = useSetCartCache()
  return useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity: number }) =>
      changeCartQuantity(productId, quantity),
    onSuccess: setCartCache,
    scope: cartScope,
  })
}

export function useRemoveFromCart() {
  const setCartCache = useSetCartCache()
  return useMutation({
    mutationFn: (productId: string) => removeFromCart(productId),
    onSuccess: setCartCache,
    scope: cartScope,
  })
}
