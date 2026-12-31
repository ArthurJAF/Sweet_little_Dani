import { expect, test } from '@playwright/test'

import { arrastarComToque, centroDo, interceptarContatos } from './apoio.js'

const destinos = {
  Instagram: 'https://www.instagram.com/loja-de-teste/',
  WhatsApp: 'https://wa.me/5500000000000',
}

let abertos

test.beforeEach(async ({ page, context }) => {
  abertos = await interceptarContatos(context)
  await abrirPagina(page)
})

const contato = (page) => page.getByRole('region', { name: 'Contato' })
const cookie = (page) => contato(page).locator('.recheio')
const link = (page, nome) => contato(page).getByRole('link', { name: nome })
// Com inert, o navegador ignora clique, Tab e leitor de tela.
const bloqueados = (page) => cookie(page).locator('.metade[inert]')
const mostrar = (page) => contato(page).getByRole('button', { name: 'Mostrar contatos' })
const assarOutro = (page) => contato(page).getByRole('button', { name: 'Assar outro' })

const centralizar = (page) =>
  cookie(page).evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))

/** Abre a página e espera o cookie parar depois da fresta que convida a puxar. */
async function abrirPagina(page) {
  await page.goto('/', { waitUntil: 'networkidle' })
  await expect(cookie(page)).toHaveAttribute('data-recheio', 'chocolate')
  await centralizar(page)
  await page.waitForTimeout(1500)
  await expectInteiro(page)
}

/** Distância entre as metades, em pixels. */
const abertura = (page) =>
  cookie(page).evaluate((el) => {
    const [esquerda, direita] = [...el.querySelectorAll('.metade')].map(
      (metade) => new DOMMatrix(getComputedStyle(metade).transform).e,
    )
    return direita - esquerda
  })

async function expectInteiro(page) {
  await expect.poll(() => abertura(page)).toBeLessThan(1)
  await expect(mostrar(page)).toBeVisible()
  await expect(bloqueados(page)).toHaveCount(2)
}

async function expectAberto(page) {
  await expect(assarOutro(page)).toBeVisible()
  await expect(bloqueados(page)).toHaveCount(0)
  for (const nome of Object.keys(destinos)) await expect(link(page, nome)).toBeVisible()
  await expect(contato(page).getByRole('status')).toContainText('Escolha por onde falar')
}

/** Segura a metade da direita (ou da esquerda, com dx negativo) e puxa. */
async function puxarComMouse(page, dx, { soltar = true } = {}) {
  const { x, y } = await centroDo(cookie(page))
  const inicio = x + Math.sign(dx) * 40
  await page.mouse.move(inicio, y)
  await page.mouse.down()
  await page.mouse.move(inicio + dx, y, { steps: 10 })
  if (soltar) await page.mouse.up()
}

for (const [lado, dx] of [['direita', 230], ['esquerda', -230]]) {
  test(`CA18: puxar para a ${lado} com o mouse arrebenta o recheio`, async ({ page }) => {
    await puxarComMouse(page, dx, { soltar: false })
    await expect(assarOutro(page)).toBeVisible()
    await page.mouse.up()
    await expectAberto(page)
    expect(abertos).toEqual([])
  })
}

test('CA18: soltar antes junta as metades de novo', async ({ page }) => {
  await puxarComMouse(page, 45, { soltar: false })
  await expect.poll(() => abertura(page)).toBeGreaterThan(15)
  await page.mouse.up()
  await expectInteiro(page)
  expect(abertos).toEqual([])
})

test('CA18 e CA19: tocar várias vezes arrebenta, sem abrir nenhum contato', async ({ page, context }) => {
  const { x, y } = await centroDo(cookie(page))
  // Bem mais toques do que o necessário, como faz quem está empolgado.
  for (let i = 0; i < 6; i++) {
    await page.mouse.click(x + 60, y, { delay: 20 })
    await page.waitForTimeout(60)
  }
  await expectAberto(page)
  expect(abertos).toEqual([])
  expect(context.pages()).toHaveLength(1)
})

test('CA18: um toque só não abre o cookie', async ({ page }) => {
  const { x, y } = await centroDo(cookie(page))
  await page.mouse.click(x + 60, y)
  await expect.poll(() => abertura(page)).toBeGreaterThan(5)
  await expectInteiro(page)
})

test('CA29: deslizar o dedo na vertical sobre o cookie só rola a página', async ({ page, hasTouch }) => {
  test.skip(!hasTouch, 'O toque só existe no tamanho de celular.')
  const rolagem = () => page.evaluate(() => window.scrollY)
  const antes = await rolagem()
  await arrastarComToque(page, cookie(page), 5, 120)
  await expect.poll(rolagem).toBeLessThan(antes - 50)
  await expectInteiro(page)
})

test('CA18: puxar com o dedo arrebenta o recheio, sem rolar a página', async ({ page, hasTouch }) => {
  test.skip(!hasTouch, 'O toque só existe no tamanho de celular.')
  const rolagem = () => page.evaluate(() => window.scrollY)
  const antes = await rolagem()
  await arrastarComToque(page, cookie(page), 170, 0)
  await expectAberto(page)
  expect(await rolagem()).toBe(antes)
  expect(abertos).toEqual([])
})

for (const [nome, destino] of Object.entries(destinos)) {
  test(`CA19: depois de aberto, a metade abre o ${nome}`, async ({ page }) => {
    await puxarComMouse(page, 230)
    await expectAberto(page)
    const novaAba = page.waitForEvent('popup')
    await link(page, nome).click()
    await (await novaAba).waitForLoadState()
    expect(abertos).toEqual([destino])
  })
}

test('CA28: "Mostrar contatos" abre, e "Assar outro" recomeça com outro recheio', async ({ page }) => {
  for (const recheio of ['chocolate', 'caramelo', 'chocolate branco', 'chocolate']) {
    await expect(cookie(page)).toHaveAttribute('data-recheio', recheio)
    await mostrar(page).click()
    await expectAberto(page)
    await assarOutro(page).click()
    await expectInteiro(page)
  }
  // O cookie novo também pode ser puxado.
  await puxarComMouse(page, 230)
  await expectAberto(page)
  expect(abertos).toEqual([])
})

test('CA21: com movimento reduzido, o cookie abre na hora e não faz a fresta', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload({ waitUntil: 'networkidle' })
  await expect(cookie(page)).toHaveAttribute('data-recheio', 'chocolate')
  await centralizar(page)
  let maior = 0
  for (let i = 0; i < 10; i++) {
    maior = Math.max(maior, await abertura(page))
    await page.waitForTimeout(50)
  }
  expect(maior).toBe(0)

  const aberturas = await mostrar(page).evaluate(async (botao) => {
    const direita = document.querySelectorAll('.recheio .metade')[1]
    const lugar = () => new DOMMatrix(getComputedStyle(direita).transform).e
    botao.click()
    const naHora = lugar()
    await new Promise((pronto) => setTimeout(pronto, 600))
    return [naHora, lugar()]
  })
  expect(aberturas[0]).toBeGreaterThan(20)
  expect(aberturas[1]).toBeCloseTo(aberturas[0], 0)
  await expectAberto(page)
})

test('CA30: se o jogo não carregar, os dois contatos aparecem e funcionam', async ({ page }) => {
  const erros = []
  page.on('pageerror', (erro) => erros.push(erro.message))
  await page.route(/recheio.*\.js/, (rota) => rota.abort())
  await page.reload({ waitUntil: 'networkidle' })
  for (const [nome, destino] of Object.entries(destinos)) {
    const novaAba = page.waitForEvent('popup')
    await link(page, nome).click()
    await (await novaAba).waitForLoadState()
    expect(abertos.at(-1)).toBe(destino)
    await page.bringToFront()
  }
  await expect(contato(page).getByRole('button')).toHaveCount(0)
  expect(erros).toEqual([])
})

test('CA28: "Mostrar contatos" funciona antes de o jogo carregar', async ({ page }) => {
  let liberar
  const espera = new Promise((pronto) => (liberar = pronto))
  await page.route(/recheio.*\.js/, async (rota) => {
    await espera
    await rota.continue()
  })
  await page.reload({ waitUntil: 'load' })
  await mostrar(page).click()
  await expectAberto(page)
  liberar()
  await expect(cookie(page)).toHaveAttribute('data-recheio', 'chocolate')
  await expectAberto(page)
  expect(await abertura(page)).toBeGreaterThan(20)
})

for (const largura of [360, 768, 1366, 1920]) {
  test(`o cookie aberto cabe na seção em ${largura} px, e a seção é baixa`, async ({ page }) => {
    await page.setViewportSize({ width: largura, height: 740 })
    await centralizar(page)
    const altura = () => contato(page).evaluate((el) => el.offsetHeight)
    const antes = await altura()
    expect(antes).toBeLessThanOrEqual(largura < 768 ? 410 : 370)

    await mostrar(page).click()
    await expectAberto(page)
    await page.waitForTimeout(1200)
    expect(await altura()).toBe(antes)

    const secao = await contato(page).boundingBox()
    for (const nome of Object.keys(destinos)) {
      const area = await link(page, nome).boundingBox()
      expect(area.x).toBeGreaterThanOrEqual(0)
      expect(area.x + area.width).toBeLessThanOrEqual(largura)
      expect(area.y).toBeGreaterThanOrEqual(secao.y - 1)
      expect(area.y + area.height).toBeLessThanOrEqual(secao.y + secao.height + 1)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(largura)
  })
}
