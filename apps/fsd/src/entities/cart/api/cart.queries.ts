import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query'
import { request } from '@/shared/api'
import type { Cart } from '../model/types'
import type { CartDto } from './cart.dto'
import { toCart } from './cart.mapper'

/** O servidor é a fonte da verdade do carrinho; o cache do TanStack Query é a cópia local. */
export const cartQueries = {
  all: () => ['cart'] as const,

  detail: () =>
    queryOptions({
      queryKey: cartQueries.all(),
      queryFn: async () => toCart(await request<CartDto>('/cart')),
    }),
}

export const useCartQuery = () => useQuery(cartQueries.detail())

/**
 * As features de checkout recebem o carrinho atualizado em toda mutation.
 * Em vez de invalidar e buscar de novo, gravam a resposta direto no cache.
 * A entidade é dona da query key, então é ela que expõe como atualizá-la.
 */
export function useSetCartCache() {
  const queryClient = useQueryClient()
  return (cart: Cart) => {
    queryClient.setQueryData(cartQueries.detail().queryKey, cart)
  }
}
