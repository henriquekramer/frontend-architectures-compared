import { expect, test } from '@playwright/test'

test.describe('catálogo', () => {
  test('lista os 12 produtos', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByRole('heading', { name: 'Catálogo', level: 1 })).toBeVisible()
    await expect(page.getByRole('article')).toHaveCount(12)
  })

  test('a busca do header filtra, ignora acentos e grava ?q= na URL', async ({ page }) => {
    await page.goto('/')

    await page.getByRole('searchbox', { name: 'Buscar produtos' }).fill('mecanico')
    await page.getByRole('button', { name: 'Buscar' }).click()

    await expect(page).toHaveURL(/\/\?q=mecanico$/)
    await expect(page.getByRole('article')).toHaveCount(1)
    await expect(page.getByRole('heading', { name: 'Teclado mecânico' })).toBeVisible()
  })

  test('o filtro de categoria grava ?category= e a busca preserva o filtro', async ({ page }) => {
    await page.goto('/')

    await page.getByRole('combobox', { name: 'Categoria' }).selectOption('casa')
    await expect(page).toHaveURL(/category=casa/)
    await expect(page.getByRole('article')).toHaveCount(4)

    await page.getByRole('searchbox', { name: 'Buscar produtos' }).fill('caneca')
    await page.getByRole('button', { name: 'Buscar' }).click()

    await expect(page).toHaveURL(/category=casa/)
    await expect(page).toHaveURL(/q=caneca/)
    await expect(page.getByRole('article')).toHaveCount(1)
    await expect(page.getByRole('heading', { name: 'Caneca térmica' })).toBeVisible()
  })

  test('abre o detalhe a partir do card', async ({ page }) => {
    await page.goto('/')

    await page.getByRole('link', { name: 'Teclado mecânico' }).click()

    await expect(page).toHaveURL(/\/produto\/p-06$/)
    await expect(page.getByRole('heading', { name: 'Teclado mecânico', level: 1 })).toBeVisible()
    await expect(page.getByText(/ou 9x de R\$\s51,00 sem juros/)).toBeVisible()
    await expect(page.getByRole('button', { name: 'Adicionar ao carrinho' })).toBeVisible()
  })

  test('abrir o produto direto pela URL funciona', async ({ page }) => {
    await page.goto('/produto/p-06')

    await expect(page.getByRole('heading', { name: 'Teclado mecânico', level: 1 })).toBeVisible()
  })

  test('produto inexistente mostra "Produto não encontrado"', async ({ page }) => {
    await page.goto('/produto/nao-existe')

    await expect(page.getByText('Produto não encontrado')).toBeVisible()
    await page.getByRole('link', { name: 'Voltar ao catálogo', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Catálogo', level: 1 })).toBeVisible()
  })
})
