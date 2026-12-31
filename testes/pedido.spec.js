import { expect, test } from '@playwright/test'

import { abrirCarrinho, adicionar, comprar, interceptarContatos } from './apoio.js'

let abertos

test.beforeEach(async ({ page, context }) => {
  abertos = await interceptarContatos(context)
  await page.goto('/')
})

/** Clica em comprar e devolve o número e o texto que chegariam ao WhatsApp. */
async function enviar(page, carrinho) {
  const novaAba = page.waitForEvent('popup')
  await comprar(carrinho).click()
  await (await novaAba).waitForLoadState()
  const endereco = new URL(abertos.at(-1))
  return { numero: endereco.pathname, texto: endereco.searchParams.get('text') }
}

test('CA13: sem nome ou recebimento, não abre o WhatsApp e indica o que falta', async ({ page, context }) => {
  await adicionar(page, 'Ovo à venda')
  const carrinho = await abrirCarrinho(page)
  const nome = carrinho.getByLabel('Seu nome')
  const faltaNome = carrinho.getByText('Digite seu nome.')
  const faltaRecebimento = carrinho.getByText('Escolha retirada ou entrega.')
  await expect(faltaNome).toHaveCount(0)

  await comprar(carrinho).click()
  await expect(faltaNome).toBeVisible()
  await expect(faltaRecebimento).toBeVisible()
  await expect(nome).toBeFocused()

  // Espaços não valem como nome.
  await nome.fill('   ')
  await carrinho.getByRole('radio', { name: 'Retirada' }).check()
  await expect(faltaRecebimento).toHaveCount(0)
  await comprar(carrinho).click()
  await expect(faltaNome).toBeVisible()

  expect(abertos).toEqual([])
  expect(context.pages()).toHaveLength(1)
})

test('CA13: só com o recebimento faltando, o foco vai para ele', async ({ page }) => {
  await adicionar(page, 'Ovo à venda')
  const carrinho = await abrirCarrinho(page)
  await carrinho.getByLabel('Seu nome').fill('Maria')
  await comprar(carrinho).click()
  await expect(carrinho.getByRole('radio', { name: 'Retirada' })).toBeFocused()
  expect(abertos).toEqual([])
})

test('CA31: o endereço só aparece na entrega, e sem ele o WhatsApp não abre', async ({ page }) => {
  await adicionar(page, 'Ovo à venda')
  const carrinho = await abrirCarrinho(page)
  const endereco = carrinho.getByLabel('Endereço de entrega')
  const faltaEndereco = carrinho.getByText('Digite o endereço de entrega.')
  await carrinho.getByLabel('Seu nome').fill('Maria')
  await expect(endereco).toHaveCount(0)

  await carrinho.getByRole('radio', { name: 'Entrega' }).check()
  await expect(endereco).toBeVisible()
  await expect(faltaEndereco).toHaveCount(0)
  await endereco.fill('  \n ')
  await comprar(carrinho).click()
  await expect(faltaEndereco).toBeVisible()
  await expect(endereco).toBeFocused()
  expect(abertos).toEqual([])

  // Na retirada, um endereço já digitado não vai na mensagem.
  await endereco.fill('Rua A, 1')
  await expect(faltaEndereco).toHaveCount(0)
  await carrinho.getByRole('radio', { name: 'Retirada' }).check()
  await expect(endereco).toHaveCount(0)
  const { texto } = await enviar(page, carrinho)
  expect(texto).not.toMatch(/Endereço|Rua A/)

  // Voltar para a entrega não obriga a digitar de novo.
  await carrinho.getByRole('radio', { name: 'Entrega' }).check()
  await expect(endereco).toHaveValue('Rua A, 1')
})

test('CA14: entrega com observação segue o modelo da spec', async ({ page }) => {
  await adicionar(page, 'Doce com dados reais', { opcao: 'Unidade', vezes: 2 })
  await adicionar(page, 'Ovo à venda')
  const carrinho = await abrirCarrinho(page)
  await carrinho.getByLabel('Seu nome').fill('  João & Cia #1  ')
  await carrinho.getByRole('radio', { name: 'Entrega' }).check()
  await carrinho.getByLabel('Endereço de entrega').fill(' Rua São João, 10 & 12, ap. #3\n\nCentro, Niterói ')
  await carrinho.getByLabel('Observação').fill('sem amendoim, 100% certo?\nportão à direita + campainha 🍪')

  const { numero, texto } = await enviar(page, carrinho)
  expect(numero).toBe('/5500000000000')
  expect(texto).toBe(`Olá! Quero fazer um pedido pelo site.

Nome: João & Cia #1
Recebimento: Entrega
Endereço: Rua São João, 10 & 12, ap. #3, Centro, Niterói

Itens:
• 2x Doce com dados reais (Unidade): R$ 25,00
• 1x Ovo à venda (Unidade): R$ 75,00

Total estimado: R$ 100,00 (sem a entrega)
Observação: sem amendoim, 100% certo?
portão à direita + campainha 🍪

Podemos combinar a data?`)

  // "Comprar" não esvazia o carrinho.
  await expect(carrinho.getByRole('listitem')).toHaveCount(2)
  await expect(carrinho.getByRole('link', { name: 'abra por aqui' })).toBeVisible()
})

test('CA14: retirada sem observação não mostra entrega nem a linha vazia', async ({ page }) => {
  await adicionar(page, 'Ovo à venda')
  const carrinho = await abrirCarrinho(page)
  await carrinho.getByLabel('Seu nome').fill('Maria')
  await carrinho.getByRole('radio', { name: 'Retirada' }).check()
  await carrinho.getByLabel('Observação').fill('   ')

  const { texto } = await enviar(page, carrinho)
  expect(texto).toBe(`Olá! Quero fazer um pedido pelo site.

Nome: Maria
Recebimento: Retirada

Itens:
• 1x Ovo à venda (Unidade): R$ 75,00

Total estimado: R$ 75,00

Podemos combinar a data?`)
})

test('depois de enviar, mudar o pedido tira o link antigo', async ({ page }) => {
  await adicionar(page, 'Ovo à venda')
  const carrinho = await abrirCarrinho(page)
  await carrinho.getByLabel('Seu nome').fill('Maria')
  await carrinho.getByRole('radio', { name: 'Retirada' }).check()
  await enviar(page, carrinho)

  await carrinho.getByRole('button', { name: /^Aumentar quantidade/ }).click()
  await expect(carrinho.getByRole('link', { name: 'abra por aqui' })).toHaveCount(0)
  const { texto } = await enviar(page, carrinho)
  expect(texto).toContain('• 2x Ovo à venda (Unidade): R$ 150,00')
})

const estaDescoberto = (alvo) =>
  alvo.evaluate((campo) => {
    const { left, top, bottom, width } = campo.getBoundingClientRect()
    const meio = left + width / 2
    return [top + 2, bottom - 2].every((y) => document.elementFromPoint(meio, y) === campo)
  })

for (const tela of [{ width: 360, height: 640 }, { width: 740, height: 360 }]) {
  test(`em ${tela.width} x ${tela.height}, nada cobre o campo que falta`, async ({ page }) => {
    await page.setViewportSize(tela)
    await adicionar(page, 'Doce com dados reais', { opcao: 'Unidade' })
    await adicionar(page, 'Ovo à venda')
    const carrinho = await abrirCarrinho(page)
    await comprar(carrinho).click()

    const nome = carrinho.getByLabel('Seu nome')
    await expect(nome).toBeFocused()
    expect(await estaDescoberto(nome)).toBe(true)

    // O campo do endereço, que nasce no meio do formulário, também fica descoberto.
    await nome.fill('Maria')
    await carrinho.getByRole('radio', { name: 'Entrega' }).check()
    await comprar(carrinho).click()
    const endereco = carrinho.getByLabel('Endereço de entrega')
    await expect(endereco).toBeFocused()
    expect(await estaDescoberto(endereco)).toBe(true)

    // Depois de comprar, o aviso final aparece sem precisar rolar.
    await endereco.fill('Rua A, 1, Centro')
    await enviar(page, carrinho)
    await expect(carrinho.getByRole('link', { name: 'abra por aqui' })).toBeInViewport({ ratio: 1 })
  })
}
