import { useMutation } from '@tanstack/react-query'
import { useSetCartCache } from '@/entities/cart'
import { removeFromCart } from '../api/remove-from-cart'

export function useRemoveFromCart() {
  const setCartCache = useSetCartCache()
  return useMutation({
    mutationFn: (productId: string) => removeFromCart(productId),
    onSuccess: setCartCache,
  })
}
