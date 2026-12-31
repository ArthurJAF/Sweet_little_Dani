import { expect, test } from '@playwright/test'

import { abrirCarrinho, adicionar, comprar, interceptarContatos } from './apoio.js'

test('CA17: sem número configurado, avisa e não abre o WhatsApp', async ({ page, context }) => {
  const abertos = await interceptarContatos(context)
  await page.goto('/')
  await adicionar(page, 'Ovo à venda')
  const carrinho = await abrirCarrinho(page)
  await carrinho.getByLabel('Seu nome').fill('Maria')
  await carrinho.getByRole('radio', { name: 'Retirada' }).check()
  await comprar(carrinho).click()

  await expect(carrinho).toContainText('O pedido pelo WhatsApp ainda não está disponível')
  await expect(carrinho.getByRole('link', { name: 'Instagram' })).toBeVisible()
  await expect(page.locator('a[href*="wa.me"], a[href*="whatsapp"]')).toHaveCount(0)
  expect(abertos).toEqual([])
  expect(context.pages()).toHaveLength(1)
})

test('CA17: a metade do WhatsApp avisa e não abre link', async ({ page, context }) => {
  const abertos = await interceptarContatos(context)
  await page.goto('/')
  const contato = page.getByRole('region', { name: 'Contato' })
  await contato.getByRole('button', { name: 'Mostrar contatos' }).click()
  await contato.getByRole('button', { name: 'WhatsApp' }).click()
  await expect(contato).toContainText('O WhatsApp da loja ainda não está disponível')
  expect(abertos).toEqual([])
  expect(context.pages()).toHaveLength(1)
})
