import { useMutation } from '@tanstack/react-query'
import { useSetCartCache } from '@/entities/cart'
import { changeCartQuantity } from '../api/change-cart-quantity'

export function useChangeCartQuantity() {
  const setCartCache = useSetCartCache()
  return useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity: number }) =>
      changeCartQuantity(productId, quantity),
    onSuccess: setCartCache,
  })
}
