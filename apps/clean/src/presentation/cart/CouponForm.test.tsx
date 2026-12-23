import { renderWithApp } from '@test/render-with-app'
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useAppliedCouponStore } from './applied-coupon-store'
import { CouponForm } from './CouponForm'

async function applyCode(code: string) {
  const view = renderWithApp(<CouponForm />)
  await view.user.type(screen.getByLabelText('Cupom de desconto'), code)
  await view.user.click(screen.getByRole('button', { name: 'Aplicar' }))
  return view
}

describe('CouponForm', () => {
  it('aplica o cupom com o código normalizado e mostra qual está em uso', async () => {
    await applyCode('  bemvindo10 ')

    expect(await screen.findByText('BEMVINDO10')).toBeInTheDocument()
    expect(useAppliedCouponStore.getState().coupon?.code).toBe('BEMVINDO10')
  })

  it('cupom inexistente mostra "Cupom não encontrado"', async () => {
    await applyCode('NAOEXISTE')

    expect(await screen.findByRole('alert')).toHaveTextContent('Cupom não encontrado')
    expect(useAppliedCouponStore.getState().coupon).toBeNull()
  })

  it('cupom vencido (pelo relógio fixo dos testes) mostra "Cupom expirado"', async () => {
    await applyCode('NATAL2025')

    expect(await screen.findByRole('alert')).toHaveTextContent('Cupom expirado')
  })

  it('remover o cupom volta para o formulário', async () => {
    const { user } = await applyCode('BEMVINDO10')

    await user.click(await screen.findByRole('button', { name: 'Remover cupom' }))

    expect(screen.getByLabelText('Cupom de desconto')).toBeInTheDocument()
    expect(useAppliedCouponStore.getState().coupon).toBeNull()
  })
})
