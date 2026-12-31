import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { abrirCarrinho, adicionar, comprar, interceptarContatos } from './apoio.js'

let abertos

test.beforeEach(async ({ page, context }) => {
  abertos = await interceptarContatos(context)
  // Sem animação, a verificação não pega um elemento no meio do caminho.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/', { waitUntil: 'networkidle' })
})

async function expectSemFalhas(page) {
  const { violations } = await new AxeBuilder({ page }).analyze()
  const resumo = violations.map(({ id, impact, nodes }) => ({
    id,
    impact,
    onde: nodes.map(({ target, failureSummary }) => `${target}: ${failureSummary}`),
  }))
  expect(resumo).toEqual([])
}

test('CA22: a página não tem falhas de acessibilidade', async ({ page }) => {
  await expectSemFalhas(page)
})

test('CA22: os contatos abertos não têm falhas', async ({ page }) => {
  await page.getByRole('button', { name: 'Mostrar contatos' }).click()
  await expect(page.locator('.metade[inert]')).toHaveCount(0)
  await expectSemFalhas(page)
})

test('CA22: o card aberto não tem falhas, à venda ou não', async ({ page }) => {
  const produtos = page.getByRole('region', { name: 'Produtos' })
  await produtos.getByRole('button', { name: 'Doce com dados reais' }).click()
  await page.getByRole('button', { name: 'Adicionar ao carrinho' }).click()
  await expectSemFalhas(page)
  await page.keyboard.press('Escape')
  await produtos.getByRole('button', { name: 'Ovo fora de época' }).click()
  await expectSemFalhas(page)
})

test('CA22: o carrinho não tem falhas, vazio, com erros ou enviado', async ({ page }) => {
  await abrirCarrinho(page)
  await expectSemFalhas(page)
  await page.keyboard.press('Escape')

  await adicionar(page, 'Ovo à venda')
  const carrinho = await abrirCarrinho(page)
  await comprar(carrinho).click()
  await expect(carrinho.getByText('Digite seu nome.')).toBeVisible()
  await expectSemFalhas(page)

  await carrinho.getByLabel('Seu nome').fill('Maria')
  await carrinho.getByRole('radio', { name: 'Entrega' }).check()
  await comprar(carrinho).click()
  await expect(carrinho.getByText('Digite o endereço de entrega.')).toBeVisible()
  await expectSemFalhas(page)

  await carrinho.getByLabel('Endereço de entrega').fill('Rua das Flores, 123, Centro')
  const novaAba = page.waitForEvent('popup')
  await comprar(carrinho).click()
  await novaAba
  await page.bringToFront()
  await expectSemFalhas(page)
})

test('CA22: toda foto de doce tem texto alternativo', async ({ page }) => {
  const fotos = page.locator('.abertura img, #sobre img, #produtos img')
  expect(await fotos.count()).toBeGreaterThan(12)
  for (const foto of await fotos.all()) await expect(foto).toHaveAttribute('alt', /\S/)
})

/** Aperta Tab até chegar ao alvo e confere se dá para ver onde o foco está. */
async function tabAte(page, alvo) {
  for (let i = 0; i < 40; i++) {
    if (await alvo.evaluate((el) => el === document.activeElement)) {
      const contorno = await alvo.evaluate((el) =>
        [getComputedStyle(el), getComputedStyle(el, '::after')].some(
          (estilo) => estilo.outlineStyle === 'solid' && parseFloat(estilo.outlineWidth) >= 2,
        ),
      )
      expect(contorno, 'o foco precisa estar visível').toBe(true)
      await expect(alvo).toBeInViewport()
      return
    }
    await page.keyboard.press('Tab')
  }
  throw new Error('Tab não chegou ao elemento.')
}

test('CA20: filtrar, escolher, comprar e abrir contatos só com o teclado', async ({ page }) => {
  const produtos = page.getByRole('region', { name: 'Produtos' })
  await tabAte(page, produtos.getByRole('button', { name: 'Cookies', exact: true }))
  await page.keyboard.press('Enter')
  const doce = produtos.getByRole('button', { name: 'Doce com dados reais' })
  await tabAte(page, doce)
  await page.keyboard.press('Enter')

  const card = page.getByRole('dialog', { name: 'Doce com dados reais' })
  await tabAte(page, card.getByRole('radio', { name: 'Caixa' }))
  await page.keyboard.press('ArrowDown')
  await expect(card.getByRole('radio', { name: 'Unidade' })).toBeChecked()
  await tabAte(page, card.getByRole('button', { name: 'Aumentar quantidade' }))
  await page.keyboard.press('Space')
  await tabAte(page, card.getByRole('button', { name: 'Adicionar ao carrinho' }))
  await page.keyboard.press('Enter')
  await tabAte(page, card.getByRole('button', { name: 'Fechar' }))
  await page.keyboard.press('Enter')
  await expect(doce).toBeFocused()

  // Os contatos ficam depois dos doces.
  await tabAte(page, page.getByRole('button', { name: 'Mostrar contatos' }))
  await page.keyboard.press('Enter')
  await expect(page.locator('.metade[inert]')).toHaveCount(0)
  await tabAte(page, page.getByRole('link', { name: 'Instagram' }))
  let novaAba = page.waitForEvent('popup')
  await page.keyboard.press('Enter')
  await novaAba
  await expect.poll(() => abertos.length).toBe(1)
  await page.bringToFront()

  await tabAte(page, page.getByRole('navigation').getByRole('button', { name: /^Carrinho/ }))
  await page.keyboard.press('Enter')
  const carrinho = page.getByRole('dialog', { name: 'Seu carrinho' })
  await tabAte(page, carrinho.getByLabel('Seu nome'))
  await page.keyboard.type('Maria')
  await tabAte(page, carrinho.getByRole('radio', { name: 'Retirada' }))
  await page.keyboard.press('Space')
  await tabAte(page, carrinho.getByLabel('Observação'))
  await tabAte(page, comprar(carrinho))
  novaAba = page.waitForEvent('popup')
  await page.keyboard.press('Enter')
  await novaAba
  await expect.poll(() => abertos.length).toBe(2)
  expect(new URL(abertos[1]).searchParams.get('text')).toContain(
    '2x Doce com dados reais (Unidade): R$ 25,00',
  )
})
