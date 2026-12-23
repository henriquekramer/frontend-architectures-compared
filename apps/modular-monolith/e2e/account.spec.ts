import { expect, test, type Page } from '@playwright/test'

async function fillLogin(page: Page, email: string, password: string) {
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Senha').fill(password)
  await page.getByRole('button', { name: 'Entrar' }).click()
}

test.describe('conta', () => {
  test('/conta sem sessão leva ao login e, depois de entrar, volta para /conta', async ({ page }) => {
    await page.goto('/conta')
    await expect(page).toHaveURL(/\/login$/)
    await expect(page.getByRole('heading', { name: 'Entrar' })).toBeVisible()

    await fillLogin(page, 'demo@mini-loja.test', 'demo1234')

    await expect(page).toHaveURL(/\/conta$/)
    await expect(page.getByRole('heading', { name: 'Minha conta' })).toBeVisible()
    await expect(page.getByRole('main').getByText('demo@mini-loja.test')).toBeVisible()
  })

  test('credencial inválida mostra o erro no formulário', async ({ page }) => {
    await page.goto('/login')

    await fillLogin(page, 'demo@mini-loja.test', 'errada123')

    await expect(page.getByRole('alert')).toHaveText('E-mail ou senha inválidos')
    await expect(page).toHaveURL(/\/login$/)
  })

  test('valida os campos antes de enviar', async ({ page }) => {
    await page.goto('/login')

    await page.getByRole('button', { name: 'Entrar' }).click()

    await expect(page.getByText('Informe um e-mail válido')).toBeVisible()
    await expect(page.getByText('A senha deve ter pelo menos 6 caracteres')).toBeVisible()
  })

  test('sair a partir de /conta leva ao catálogo', async ({ page }) => {
    await page.goto('/login')
    await fillLogin(page, 'demo@mini-loja.test', 'demo1234')
    await expect(page.getByRole('heading', { name: 'Minha conta' })).toBeVisible()

    await page.getByRole('main').getByRole('button', { name: 'Sair' }).click()

    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByRole('heading', { name: 'Catálogo', level: 1 })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Entrar' })).toBeVisible()
  })

  test('a sessão sobrevive a um reload', async ({ page }) => {
    await page.goto('/login')
    await fillLogin(page, 'demo@mini-loja.test', 'demo1234')
    await expect(page.getByRole('heading', { name: 'Minha conta' })).toBeVisible()

    await page.reload()

    await expect(page.getByRole('heading', { name: 'Minha conta' })).toBeVisible()
    await expect(page.getByRole('main').getByText('demo@mini-loja.test')).toBeVisible()
  })
})
