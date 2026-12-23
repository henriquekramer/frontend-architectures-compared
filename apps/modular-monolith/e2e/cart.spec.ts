import { expect, test } from '@playwright/test'

// O carrinho vive na memória da página (MSW): navegue por clique, porque um reload zera o carrinho.
test.describe('carrinho', () => {
  test('adicionar a partir do card atualiza o mini-carrinho, inclusive com cliques repetidos', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('link', { name: 'Carrinho com 0 itens', exact: true })).toBeVisible()
    const card = page.getByRole('article', { name: 'Teclado mecânico' })

    await card.getByRole('button', { name: 'Adicionar ao carrinho' }).click()
    await expect(card.getByText('Adicionado!')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Carrinho com 1 item', exact: true })).toBeVisible()

    // Dois cliques seguidos: o segundo acontece enquanto o primeiro ainda está em andamento.
    await card.getByRole('button', { name: 'Adicionar ao carrinho' }).click()
    await card.getByRole('button', { name: 'Adicionando…' }).click()
    await expect(page.getByRole('link', { name: 'Carrinho com 3 itens', exact: true })).toBeVisible()
  })

  test('no carrinho, altera a quantidade, confere o total, remove e mostra o estado vazio', async ({ page }) => {
    await page.goto('/produto/p-06')
    await page.getByRole('button', { name: 'Adicionar ao carrinho' }).click()
    await page.getByRole('link', { name: 'Carrinho com 1 item', exact: true }).click()

    await expect(page).toHaveURL(/\/carrinho$/)
    const row = page.getByRole('listitem', { name: 'Teclado mecânico' })
    await expect(row.getByRole('button', { name: 'Diminuir quantidade' })).toBeDisabled()

    await row.getByRole('button', { name: 'Aumentar quantidade' }).click()
    await expect(row.getByText('2', { exact: true })).toBeVisible()
    await expect(page.getByText(/Total: R\$\s918,00/)).toBeVisible()
    await expect(row.getByRole('button', { name: 'Diminuir quantidade' })).toBeEnabled()

    await row.getByRole('button', { name: 'Remover' }).click()
    await expect(page.getByText('Seu carrinho está vazio')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Carrinho com 0 itens', exact: true })).toBeVisible()
  })
})
