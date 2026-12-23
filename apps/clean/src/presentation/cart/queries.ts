import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import type { Cart } from '@/domain/cart/cart'
import { useUseCases } from '@/presentation/app/use-cases-context'
import { useAppliedCouponStore } from './applied-coupon-store'

/** Query keys do carrinho. O cache é decisão da presentation (ADR 0002). */
export const cartKeys = {
  detail: () => ['cart'] as const,
}

/**
 * Todas as mutations do carrinho rodam em fila (mesmo scope). Cada resposta traz o carrinho
 * inteiro e é gravada no cache: em paralelo, uma resposta fora de ordem sobrescreveria o
 * carrinho com uma versão velha.
 */
const cartScope = { id: 'cart' }

export function useCart() {
  const { cart } = useUseCases()
  return useQuery({ queryKey: cartKeys.detail(), queryFn: () => cart.getCart() })
}

/**
 * Opções comuns às mutations do carrinho:
 * - onMutate cancela um GET do carrinho em andamento: ele terminaria depois e gravaria por cima a versão velha;
 * - onSuccess grava no cache o carrinho retornado;
 * - scope põe as mutations em fila.
 */
function useCartMutationOptions() {
  const queryClient = useQueryClient()
  return {
    onMutate: () => queryClient.cancelQueries({ queryKey: cartKeys.detail() }),
    onSuccess: (next: Cart) => {
      queryClient.setQueryData(cartKeys.detail(), next)
    },
    scope: cartScope,
  }
}

export function useAddToCart() {
  const { cart } = useUseCases()
  const cartMutationOptions = useCartMutationOptions()
  return useMutation({
    mutationFn: (productId: string) => cart.addToCart(productId),
    ...cartMutationOptions,
  })
}

export function useChangeQuantity() {
  const { cart } = useUseCases()
  const cartMutationOptions = useCartMutationOptions()
  return useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity: number }) =>
      cart.changeQuantity(productId, quantity),
    ...cartMutationOptions,
  })
}

export function useRemoveFromCart() {
  const { cart } = useUseCases()
  const cartMutationOptions = useCartMutationOptions()
  return useMutation({
    mutationFn: (productId: string) => cart.removeFromCart(productId),
    ...cartMutationOptions,
  })
}

export function useApplyCoupon() {
  const { pricing } = useUseCases()
  const apply = useAppliedCouponStore((state) => state.apply)
  return useMutation({
    mutationFn: (code: string) => pricing.findCoupon(code),
    onSuccess: (coupon) => apply(coupon),
  })
}

/** Junta o carrinho do cache, o cupom aplicado e a regra de preço. O cálculo é síncrono e puro. */
export function useCartPricing() {
  const { pricing } = useUseCases()
  const cartQuery = useCart()
  const coupon = useAppliedCouponStore((state) => state.coupon)
  const cart = cartQuery.data
  const result = useMemo(() => (cart ? pricing.priceCart({ cart, coupon }) : undefined), [cart, coupon, pricing])
  return { cartQuery, pricing: result }
}
