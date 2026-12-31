import { expect, test } from '@playwright/test'

import { abrirCarrinho, adicionar, botaoDoCarrinho, comprar } from './apoio.js'

const CHAVE = 'sweet-little-dani:carrinho:v1'
const total = (carrinho) => carrinho.getByText(/^Total estimado/)

test('CA10: o menu mostra a quantidade total, atualizada a cada mudança', async ({ page }) => {
  await page.goto('/')
  const botao = botaoDoCarrinho(page)
  await expect(botao).toHaveAccessibleName('Carrinho, 0 itens')

  await adicionar(page, 'Ovo à venda')
  await expect(botao).toHaveAccessibleName('Carrinho, 1 item')
  await expect(botao).toHaveText('1')

  await adicionar(page, 'Doce com dados reais', { opcao: 'Unidade', vezes: 2 })
  await expect(botao).toHaveText('3')

  const carrinho = await abrirCarrinho(page)
  await carrinho.getByRole('button', { name: 'Aumentar quantidade de Ovo à venda' }).click()
  await carrinho.getByRole('button', { name: 'Remover Doce com dados reais (Unidade)' }).click()
  await page.keyboard.press('Escape')
  await expect(botao).toHaveText('2')
})

test('CA11: mudar quantidade, remover e esvaziar atualizam itens e total', async ({ page }) => {
  await page.goto('/')
  await adicionar(page, 'Doce com dados reais', { opcao: 'Unidade' })
  await adicionar(page, 'Doce com dados reais', { opcao: 'Caixa' })
  await adicionar(page, 'Ovo à venda')

  const carrinho = await abrirCarrinho(page)
  const linhas = carrinho.getByRole('listitem')
  await expect(linhas).toHaveCount(3)
  await expect(total(carrinho)).toContainText(/R\$\s131,50/)

  const unidade = linhas.filter({ hasText: 'Unidade, R$' }).filter({ hasText: 'dados reais' })
  await unidade.getByRole('button', { name: /^Aumentar/ }).click()
  await expect(unidade).toContainText(/R\$\s25,00/)
  await expect(total(carrinho)).toContainText(/R\$\s144,00/)

  await unidade.getByRole('button', { name: /^Diminuir/ }).click()
  await expect(unidade.getByRole('button', { name: /^Diminuir/ })).toBeDisabled()
  await expect(total(carrinho)).toContainText(/R\$\s131,50/)

  await carrinho.getByRole('button', { name: 'Remover Ovo à venda' }).click()
  await expect(linhas).toHaveCount(2)
  await expect(total(carrinho)).toContainText(/R\$\s56,50/)
  // O teclado não perde o lugar quando o botão some.
  await expect(carrinho.getByRole('heading', { name: 'Seu carrinho' })).toBeFocused()

  await carrinho.getByRole('button', { name: 'Esvaziar carrinho' }).click()
  await expect(carrinho).toContainText('Seu carrinho está vazio')
  await expect(linhas).toHaveCount(0)
})

test('CA12: ao recarregar, os itens continuam e os dados do cliente não', async ({ page }) => {
  await page.goto('/')
  await adicionar(page, 'Doce com dados reais', { opcao: 'Unidade', vezes: 2 })

  let carrinho = await abrirCarrinho(page)
  await carrinho.getByLabel('Seu nome').fill('Maria')
  await carrinho.getByRole('radio', { name: 'Entrega' }).check()
  await carrinho.getByLabel('Endereço de entrega').fill('Rua das Flores, 123')
  await carrinho.getByLabel('Observação').fill('sem amendoim')

  // Fechar e abrir de novo não apaga o que foi digitado.
  await page.keyboard.press('Escape')
  carrinho = await abrirCarrinho(page)
  await expect(carrinho.getByLabel('Seu nome')).toHaveValue('Maria')
  await expect(carrinho.getByLabel('Endereço de entrega')).toHaveValue('Rua das Flores, 123')

  const salvo = await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))
  expect(salvo).not.toMatch(/Maria|amendoim|entrega|Flores/i)

  await page.reload()
  carrinho = await abrirCarrinho(page)
  await expect(carrinho.getByRole('listitem')).toHaveCount(1)
  await expect(total(carrinho)).toContainText(/R\$\s25,00/)
  await expect(carrinho.getByLabel('Seu nome')).toHaveValue('')
  await expect(carrinho.getByLabel('Observação')).toHaveValue('')
  await expect(carrinho.getByRole('radio', { name: 'Entrega' })).not.toBeChecked()
  await expect(carrinho.getByRole('radio', { name: 'Retirada' })).not.toBeChecked()
  await carrinho.getByRole('radio', { name: 'Entrega' }).check()
  await expect(carrinho.getByLabel('Endereço de entrega')).toHaveValue('')
})

test('CA15: avisa sobre encomenda, data e taxa de entrega', async ({ page }) => {
  await page.goto('/')
  await adicionar(page, 'Ovo à venda')
  const carrinho = await abrirCarrinho(page)
  await expect(carrinho).toContainText('feitos por encomenda')
  await expect(carrinho).toContainText('A data é combinada pelo WhatsApp')

  const taxa = carrinho.getByText('A taxa de entrega não está incluída.')
  await carrinho.getByRole('radio', { name: 'Entrega' }).check()
  await expect(taxa).toBeVisible()
  await carrinho.getByRole('radio', { name: 'Retirada' }).check()
  await expect(taxa).toHaveCount(0)
})

test('CA16: o que não está mais à venda sai do carrinho, com aviso', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(
    ([chave, itens]) => localStorage.setItem(chave, itens),
    [
      CHAVE,
      JSON.stringify([
        { doceId: 'doce-que-saiu', opcaoId: 'unidade', quantidade: 1 },
        { doceId: 'sazonal-desligado', opcaoId: 'unidade', quantidade: 2 },
        { doceId: 'doce-real', opcaoId: 'opcao-que-saiu', quantidade: 1 },
        { doceId: 'doce-real', opcaoId: 'unidade', quantidade: 3 },
      ]),
    ],
  )
  await page.reload()

  const aviso = page.getByText(/não está mais à venda/)
  await expect(aviso).toBeInViewport()
  await expect(aviso).toContainText('Ovo fora de época')
  await expect(botaoDoCarrinho(page)).toHaveText('3')

  await page.getByRole('button', { name: 'Entendi' }).click()
  await expect(aviso).toHaveCount(0)
  await page.reload()
  await expect(botaoDoCarrinho(page)).toHaveText('3')
  await expect(aviso).toHaveCount(0)
})

for (const salvo of ['isto não é json', '{"a":1}', '[null, 5, {"doceId":"doce-real","opcaoId":"unidade","quantidade":-2}]']) {
  test(`dados salvos corrompidos não quebram o site: ${salvo.slice(0, 16)}`, async ({ page }) => {
    await page.addInitScript(([chave, valor]) => localStorage.setItem(chave, valor), [CHAVE, salvo])
    await page.goto('/')
    await expect(botaoDoCarrinho(page)).toHaveText('0')
  })
}

test('carrinho vazio leva aos doces', async ({ page }) => {
  await page.goto('/')
  const carrinho = await abrirCarrinho(page)
  await expect(comprar(carrinho)).toHaveCount(0)
  await carrinho.getByRole('link', { name: 'Ver os doces' }).click()
  await expect(carrinho).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Produtos' })).toBeInViewport()
})

for (const largura of [360, 768, 1366, 1920]) {
  test(`menu e carrinho cabem na tela em ${largura} px`, async ({ page }) => {
    await page.setViewportSize({ width: largura, height: 640 })
    await page.goto('/')
    // Vários itens, para a lista ser maior que a tela.
    await adicionar(page, 'Doce com dados reais', { opcao: 'Unidade' })
    await adicionar(page, 'Doce com dados reais', { opcao: 'Caixa' })
    await adicionar(page, 'Ovo à venda')
    await expect(botaoDoCarrinho(page)).toBeInViewport({ ratio: 1 })
    const carrinho = await abrirCarrinho(page)
    await expect(comprar(carrinho)).toBeInViewport({ ratio: 1 })
    await expect(total(carrinho)).toBeInViewport({ ratio: 1 })

    // O aviso de encomenda aparece junto do nome quando o pedido está incompleto.
    await comprar(carrinho).click()
    await expect(carrinho.getByText('feitos por encomenda')).toBeInViewport({ ratio: 1 })
    await expect(carrinho.getByRole('button', { name: 'Fechar' })).toBeInViewport({ ratio: 1 })
    const sobra = await carrinho.evaluate((el) => [
      el.scrollWidth - el.clientWidth,
      document.documentElement.scrollWidth - window.innerWidth,
    ])
    expect(Math.max(...sobra)).toBeLessThanOrEqual(0)
  })
}
