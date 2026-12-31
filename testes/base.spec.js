import { expect, test } from '@playwright/test'

test('abre em português, com a cor da marca e sem erros', async ({ page }) => {
  const erros = []
  page.on('pageerror', (erro) => erros.push(erro.message))
  page.on('console', (msg) => msg.type() === 'error' && erros.push(msg.text()))

  await page.goto('/')

  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await expect(page.getByRole('heading', { level: 1, name: /Sweet Little Dani/ })).toBeVisible()
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(246, 240, 230)')
  expect(erros).toEqual([])
})
