import { expect, test, type Page } from '@playwright/test'

// Escopo a mais desta versão (não existe nas outras duas): promoções, cupom e dica de frete.
// O carrinho e o cupom vivem na memória da página (MSW): navegue por clique, porque um reload zera os dois.

async function addFromCatalog(page: Page, names: string[]) {
  for (const [index, name] of names.entries()) {
    await page.getByRole('article', { name }).getByRole('button', { name: 'Adicionar ao carrinho' }).click()
    const count = index + 1
    await expect(
      page.getByRole('link', { name: `Carrinho com ${count} ${count === 1 ? 'item' : 'itens'}`, exact: true }),
    ).toBeVisible()
  }
}

async function openCart(page: Page) {
  await page.getByRole('link', { name: /^Carrinho com/ }).click()
  await expect(page).toHaveURL(/\/carrinho$/)
}

async function applyCoupon(page: Page, code: string) {
  await page.getByLabel('Cupom de desconto').fill(code)
  await page.getByRole('button', { name: 'Aplicar' }).click()
}

const pricingLine = (page: Page, label: string) =>
  page.getByRole('list', { name: 'Valores do pedido' }).getByRole('listitem').filter({ hasText: label })

test.describe('promoções', () => {
  test('leve 3, pague 2 com BEMVINDO10: o exemplo de referência da spec', async ({ page }) => {
    await page.goto('/')
    await addFromCatalog(page, [
      'Livro de arquitetura de software',
      'Livro de React moderno',
      'Livro de TypeScript avançado',
      'Caneca térmica',
    ])
    await openCart(page)
    await expect(pricingLine(page, 'Leve 3, pague 2 (Livros)')).toContainText(/R\$\s69,00/)

    await applyCoupon(page, ' bemvindo10 ')

    await expect(page.getByText('BEMVINDO10', { exact: true })).toBeVisible()
    await expect(pricingLine(page, 'Cupom BEMVINDO10')).toContainText(/R\$\s24,43/)
    await expect(pricingLine(page, 'Frete')).toContainText('grátis')
    await expect(page.getByText(/Total: R\$\s219,87/)).toBeVisible()
  })

  test('NATAL2025 vencido mostra "Cupom expirado"', async ({ page }) => {
    await page.goto('/')
    await addFromCatalog(page, ['Caneca térmica'])
    await openCart(page)

    await applyCoupon(page, 'NATAL2025')

    await expect(page.getByRole('alert')).toHaveText('Cupom expirado')
  })

  test('o cupom continua aplicado, mas não desconta, quando o carrinho cai abaixo do mínimo', async ({ page }) => {
    await page.goto('/')
    await addFromCatalog(page, ['Caneca térmica', 'Luminária de mesa'])
    await openCart(page)
    await applyCoupon(page, 'BEMVINDO10')
    await expect(pricingLine(page, 'Cupom BEMVINDO10')).toContainText(/R\$\s20,98/)

    await page.getByRole('listitem', { name: 'Luminária de mesa' }).getByRole('button', { name: 'Remover' }).click()

    await expect(page.getByText(/Faltam R\$\s20,10 para usar este cupom/)).toBeVisible()
    await expect(pricingLine(page, 'Cupom BEMVINDO10')).toContainText('não aplicado')
    await expect(page.getByText(/Faltam R\$\s120,10 para o frete grátis/)).toBeVisible()
  })

  test('o selo "Leve 3, pague 2" aparece só nos livros', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByRole('article', { name: 'Livro de React moderno' }).getByText('Leve 3, pague 2')).toBeVisible()
    await expect(page.getByRole('article', { name: 'Caneca térmica' }).getByText('Leve 3, pague 2')).toHaveCount(0)
  })

  test('a dica de frete no detalhe do produto acompanha o carrinho', async ({ page }) => {
    await page.goto('/produto/p-09')
    await expect(page.getByText(/Faltam R\$\s120,10 para o frete grátis/)).toBeVisible()

    await page.goto('/produto/p-06')
    await expect(page.getByText('Adicionando este produto, seu frete fica grátis')).toBeVisible()

    await page.getByRole('button', { name: 'Adicionar ao carrinho' }).click()

    await expect(page.getByText('Seu carrinho já tem frete grátis')).toBeVisible()
  })
})
