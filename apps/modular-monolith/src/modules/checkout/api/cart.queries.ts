import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query'
import { request } from '@/shared/api'
import type { Cart } from '../model/types'
import type { CartDto } from './cart.dto'
import { toCart } from './cart.mapper'

/**
 * O servidor é a fonte da verdade do carrinho; o cache do TanStack Query é a cópia local.
 * A query key é privada do módulo: nenhum outro módulo lê ou invalida o cache do carrinho.
 */
export const cartQueries = {
  all: () => ['cart'] as const,

  detail: () =>
    queryOptions({
      queryKey: cartQueries.all(),
      queryFn: async () => toCart(await request<CartDto>('/cart')),
    }),
}

export const useCartQuery = () => useQuery(cartQueries.detail())

/** Toda mutation recebe o carrinho atualizado: em vez de buscar de novo, grava a resposta no cache. */
export function useSetCartCache() {
  const queryClient = useQueryClient()
  return (cart: Cart) => {
    queryClient.setQueryData(cartQueries.detail().queryKey, cart)
  }
}
