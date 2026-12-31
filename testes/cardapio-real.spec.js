import { expect, test } from '@playwright/test'

// Confere o cardápio publicado sem fixar nomes nem preços, que mudam com a loja.
test('todas as fotos do cardápio real carregam, com texto alternativo', async ({ page }) => {
  const erros = []
  page.on('pageerror', (erro) => erros.push(erro.message))

  await page.goto('/')
  const fotos = page.locator('#produtos img')
  await expect(fotos.first()).toBeVisible()

  for (const foto of await fotos.all()) {
    await foto.scrollIntoViewIfNeeded()
    await expect(foto).toHaveAttribute('alt', /\S/)
    await expect.poll(() => foto.evaluate((img) => img.complete && img.naturalWidth)).toBeGreaterThan(0)
  }
  expect(erros).toEqual([])
})

test('todo doce do cardápio real abre e pertence a um filtro', async ({ page }) => {
  await page.goto('/')
  const produtos = page.getByRole('region', { name: 'Produtos' })
  const cards = produtos.getByRole('listitem')
  const total = await cards.count()

  for (const card of await cards.all()) {
    await card.getByRole('button').click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
  }

  let somaDosFiltros = 0
  const filtros = produtos.getByRole('group', { name: 'Filtrar por categoria' }).getByRole('button')
  for (const filtro of (await filtros.all()).slice(1)) {
    await filtro.click()
    somaDosFiltros += await cards.count()
  }
  expect(somaDosFiltros).toBe(total)
})
