import { useMutation } from '@tanstack/react-query'
import { useSetCartCache } from '@/entities/cart'
import { addToCart } from '../api/add-to-cart'

export function useAddToCart() {
  const setCartCache = useSetCartCache()
  return useMutation({
    mutationFn: (productId: string) => addToCart(productId),
    onSuccess: setCartCache,
  })
}
