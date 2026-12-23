import { expect, test } from '@playwright/test'

test.describe('plataforma', () => {
  test('o tema alterna e persiste depois de recarregar', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')

    await page.getByRole('button', { name: 'Ativar tema escuro' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await expect(page.getByRole('button', { name: 'Ativar tema claro' })).toBeVisible()
  })

  test('rota desconhecida mostra a página 404', async ({ page }) => {
    await page.goto('/rota-que-nao-existe')

    await expect(page.getByText('Página não encontrada')).toBeVisible()
    await page.getByRole('link', { name: 'Ir para o catálogo' }).click()
    await expect(page.getByRole('heading', { name: 'Catálogo', level: 1 })).toBeVisible()
  })
})
