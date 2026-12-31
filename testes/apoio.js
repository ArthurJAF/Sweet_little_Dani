import { expect } from '@playwright/test'

/** Troca o WhatsApp e o Instagram por uma página vazia e anota os endereços que seriam abertos. */
export async function interceptarContatos(context) {
  const abertos = []
  await context.route(/wa\.me|whatsapp\.com|instagram\.com/, (rota) => {
    abertos.push(rota.request().url())
    return rota.fulfill({ contentType: 'text/html', body: '<title>Contato de teste</title>' })
  })
  return abertos
}

export async function adicionar(page, nome, { opcao, vezes = 1 } = {}) {
  await page.getByRole('region', { name: 'Produtos' }).getByRole('button', { name: nome }).click()
  const card = page.getByRole('dialog', { name: nome })
  if (opcao) await card.getByRole('radio', { name: opcao }).check()
  for (let i = 1; i < vezes; i++) {
    await card.getByRole('button', { name: 'Aumentar quantidade' }).click()
  }
  await card.getByRole('button', { name: 'Adicionar ao carrinho' }).click()
  await card.getByRole('button', { name: 'Fechar' }).click()
  await expect(card).toHaveCount(0)
}

export const botaoDoCarrinho = (page) =>
  page.getByRole('navigation').getByRole('button', { name: /^Carrinho/ })

export async function abrirCarrinho(page) {
  await botaoDoCarrinho(page).click()
  const carrinho = page.getByRole('dialog', { name: 'Seu carrinho' })
  await expect(carrinho).toBeVisible()
  return carrinho
}

export const comprar = (carrinho) => carrinho.getByRole('button', { name: 'Comprar pelo WhatsApp' })

export async function centroDo(alvo) {
  const { x, y, width, height } = await alvo.boundingBox()
  return { x: x + width / 2, y: y + height / 2 }
}

/** Dedo de verdade, pelo protocolo do navegador: o Playwright só oferece o toque simples. */
export async function arrastarComToque(page, alvo, dx, dy) {
  await alvo.scrollIntoViewIfNeeded()
  const { x, y } = await centroDo(alvo)
  const cdp = await page.context().newCDPSession(page)
  const toque = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
  await toque('touchStart', [{ x, y }])
  for (let passo = 1; passo <= 8; passo++) {
    await toque('touchMove', [{ x: x + (dx * passo) / 8, y: y + (dy * passo) / 8 }])
  }
  await toque('touchEnd', [])
}
