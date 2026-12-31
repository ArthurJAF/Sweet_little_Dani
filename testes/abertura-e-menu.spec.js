import { expect, test } from '@playwright/test'

import { adicionar, interceptarContatos } from './apoio.js'

const telas = [
  { width: 360, height: 740 },
  { width: 768, height: 1024 },
  { width: 1366, height: 768 },
  { width: 1920, height: 1080 },
]

for (const tela of telas) {
  test(`CA01: abertura completa e sem rolagem lateral em ${tela.width} px`, async ({ page }) => {
    await page.setViewportSize(tela)
    await page.goto('/')

    const abertura = page.getByRole('banner')
    const fotos = abertura.locator('.abertura-foto')
    await expect(fotos).toHaveCount(11)
    for (const foto of await fotos.all()) {
      await expect(foto).toBeInViewport({ ratio: 0.99 })
      await expect.poll(() => foto.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0)
    }

    const logo = abertura.getByRole('img', { name: 'Sweet Little Dani Bakery' })
    await expect(logo).toBeInViewport({ ratio: 0.99 })
    const [areaDaLogo, areaDaAbertura] = [await logo.boundingBox(), await abertura.boundingBox()]
    const centro = (area) => [area.x + area.width / 2, area.y + area.height / 2]
    const [x, y] = centro(areaDaLogo)
    const [xEsperado, yEsperado] = centro(areaDaAbertura)
    expect(Math.abs(x - xEsperado)).toBeLessThan(2)
    expect(Math.abs(y - yEsperado)).toBeLessThan(2)

    // Os links fazem parte da primeira tela.
    await expect(page.getByRole('navigation').getByRole('link', { name: 'Contato' })).toBeInViewport({ ratio: 0.99 })

    const larguraDaPagina = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(larguraDaPagina).toBeLessThanOrEqual(tela.width)
  })
}

for (const secao of ['Sobre', 'Produtos', 'Contato']) {
  test(`CA03: o link ${secao} leva à seção, sem esconder o título`, async ({ page }) => {
    await page.goto('/')
    const menu = page.getByRole('navigation')
    await menu.getByRole('link', { name: secao }).click()

    const titulo = page.getByRole('heading', { level: 2, name: secao })
    await expect(titulo).toBeInViewport({ ratio: 1 })

    // O menu continua à vista, e o título fica abaixo dele.
    await expect(menu).toBeInViewport({ ratio: 1 })
    // As duas posições são lidas no mesmo instante.
    const distancia = () =>
      titulo.evaluate((el) => {
        const fimDoMenu = document.querySelector('nav').getBoundingClientRect().bottom
        return el.getBoundingClientRect().top - fimDoMenu
      })
    await expect.poll(distancia).toBeGreaterThanOrEqual(0)
  })
}

test('CA02: ao rolar, o menu fica no topo, semitransparente, e depois volta ao lugar', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  const menu = page.getByRole('navigation')
  const posicoes = () =>
    menu.evaluate((nav) =>
      [nav, ...nav.querySelectorAll('li')].map((el) => {
        const { x, y } = el.getBoundingClientRect()
        return [Math.round(x), Math.round(y)]
      }),
    )
  const inicio = await posicoes()
  expect(inicio[0][1]).toBeGreaterThan(300)

  await page.evaluate(() => window.scrollTo(0, document.querySelector('#produtos').offsetTop))
  await expect.poll(async () => (await posicoes())[0]).toEqual([0, 0])
  const transparencia = await menu.evaluate((nav) =>
    Number(getComputedStyle(nav).backgroundColor.match(/[\d.]+(?=\)$)/)[0]),
  )
  expect(transparencia).toBeGreaterThan(0.5)
  expect(transparencia).toBeLessThan(1)

  await page.evaluate(() => window.scrollTo(0, 0))
  await expect.poll(posicoes).toEqual(inicio)
})

/** Distância entre o primeiro link e o carrinho, que diminui quando o menu sobe. */
const larguraDosLinks = (page) =>
  page.getByRole('navigation').evaluate((nav) => {
    const itens = nav.querySelectorAll('li')
    return Math.round(itens[itens.length - 1].getBoundingClientRect().x - itens[0].getBoundingClientRect().x)
  })

const rolarAteOTopoDoMenu = (page) =>
  page.evaluate(() => window.scrollTo({ top: document.querySelector('#sobre').offsetTop, behavior: 'instant' }))

test('CA02: os links se aproximam ao subir', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  await page.goto('/', { waitUntil: 'networkidle' })
  const antes = await larguraDosLinks(page)
  await rolarAteOTopoDoMenu(page)
  await expect.poll(() => larguraDosLinks(page)).toBeLessThan(antes - 60)
})

test('CA21: com movimento reduzido, o menu sobe sem animação', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1366, height: 768 })
  await page.goto('/', { waitUntil: 'networkidle' })
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto')
  const antes = await larguraDosLinks(page)
  await rolarAteOTopoDoMenu(page)
  await expect.poll(async () => (await page.getByRole('navigation').boundingBox()).y).toBe(0)
  await page.waitForTimeout(500)
  expect(await larguraDosLinks(page)).toBe(antes)
})

test('se os arquivos de animação falharem, menu, card e contato continuam funcionando', async ({ page, context }) => {
  const abertos = await interceptarContatos(context)
  const erros = []
  page.on('pageerror', (erro) => erros.push(erro.message))
  await page.route(/(SubidaDoMenu|recheio).*\.js/, (rota) => rota.abort())
  await page.goto('/', { waitUntil: 'networkidle' })

  await page.getByRole('navigation').getByRole('link', { name: 'Produtos' }).click()
  await expect(page.getByRole('heading', { name: 'Produtos' })).toBeInViewport()
  await adicionar(page, 'Ovo à venda')

  const novaAba = page.waitForEvent('popup')
  await page.getByRole('link', { name: 'Instagram' }).click()
  await (await novaAba).waitForLoadState()
  expect(abertos).toHaveLength(1)
  expect(erros).toEqual([])
})

const logoDoMenu = (page) => page.getByRole('link', { name: 'Sweet Little Dani, voltar ao início' })

for (const movimento of ['no-preference', 'reduce']) {
  for (const largura of [360, 390, 768, 1366, 1920]) {
    test(`CA25: em ${largura} px, a logo para no menu sem cobrir os links (movimento: ${movimento})`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: movimento })
      await page.setViewportSize({ width: largura, height: 768 })
      await page.goto('/', { waitUntil: 'networkidle' })
      // Dois dígitos no carrinho é o caso mais apertado.
      await adicionar(page, 'Ovo à venda', { vezes: 12 })
      await rolarAteOTopoDoMenu(page)

      const folgas = () =>
        page.getByRole('navigation').evaluate((nav) => {
          const caixa = (el) => el.getBoundingClientRect()
          const logo = caixa(nav.querySelector('.menu-logo'))
          const itens = [...nav.querySelectorAll('li')].map(caixa)
          return {
            naEsquerda: logo.left >= 0 && logo.right < window.innerWidth / 2,
            dentroDoMenu: logo.top >= 0 && logo.bottom <= caixa(nav).bottom,
            tamanho: Math.round(logo.width),
            semCobrir: itens[0].left >= logo.right,
            cabe: itens.at(-1).right <= document.documentElement.clientWidth,
          }
        })
      await expect.poll(folgas).toEqual({
        naEsquerda: true,
        dentroDoMenu: true,
        tamanho: largura < 480 ? 44 : 58,
        semCobrir: true,
        cabe: true,
      })
      await expect(logoDoMenu(page)).toBeVisible()
    })
  }
}

test('CA25: ao voltar, a logo retorna ao centro da abertura', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  const distancia = () =>
    page.evaluate(() => {
      const centro = (seletor) => {
        const { x, y, width, height } = document.querySelector(seletor).getBoundingClientRect()
        return [x + width / 2, y + height / 2, width]
      }
      const abertura = centro('.abertura-logo')
      return Math.max(...centro('.menu-logo').map((valor, i) => Math.abs(valor - abertura[i])))
    })
  await expect.poll(distancia).toBeLessThan(1)
  await rolarAteOTopoDoMenu(page)
  await expect.poll(distancia).toBeGreaterThan(100)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await expect.poll(distancia).toBeLessThan(1)
})

for (const movimento of ['no-preference', 'reduce']) {
  test(`CA26: a logo do menu volta ao início (movimento: ${movimento})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: movimento })
    await page.goto('/', { waitUntil: 'networkidle' })
    await page.evaluate(() => document.querySelector('#contato').scrollIntoView({ behavior: 'instant' }))
    await expect(logoDoMenu(page)).toBeInViewport({ ratio: 1 })
    await logoDoMenu(page).click()
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  })
}

test('CA21: com movimento reduzido, a logo da abertura fica parada', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/', { waitUntil: 'networkidle' })
  await expect(page.locator('.abertura-logo')).toHaveCSS('opacity', '1')
  await expect(logoDoMenu(page)).toBeHidden()
})

test('voltar ao menu pelo teclado não muda a posição da página', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  await page.evaluate(() => document.querySelector('#produtos').scrollIntoView({ behavior: 'instant' }))
  await expect.poll(async () => (await page.getByRole('navigation').boundingBox()).y).toBe(0)
  const posicao = () => page.evaluate(() => window.scrollY)
  const antes = await posicao()
  await page
    .getByRole('navigation')
    .getByRole('link', { name: 'Contato' })
    .evaluate((link) => link.focus({ preventScroll: true }))
  for (let i = 0; i < 3; i++) await page.keyboard.press('Shift+Tab')
  await expect(logoDoMenu(page)).toBeFocused()
  await page.waitForTimeout(500)
  expect(await posicao()).toBe(antes)
})

test('voltar pelo teclado não esconde um doce atrás do menu', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const doces = page.locator('#produtos .doce button')
  await doces.last().focus()
  // O primeiro doce fica acima da tela.
  await page.evaluate(() =>
    window.scrollTo({ top: document.querySelector('.doces').getBoundingClientRect().bottom + window.scrollY - 80 }),
  )
  for (let i = 0; i < (await doces.count()) - 1; i++) await page.keyboard.press('Shift+Tab')
  await expect(doces.first()).toBeFocused()
  const fimDoMenu = await page.getByRole('navigation').evaluate((nav) => nav.getBoundingClientRect().bottom)
  await expect.poll(async () => (await doces.first().boundingBox()).y).toBeGreaterThanOrEqual(fimDoMenu)
})

const linkAtual = (page) => page.getByRole('navigation').locator('a[aria-current]')

for (const tela of telas) {
  test(`CA32: em ${tela.width} px, só o link da seção atual fica destacado`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize(tela)
    await page.goto('/', { waitUntil: 'networkidle' })
    const menu = page.getByRole('navigation')
    await expect(linkAtual(page)).toHaveCount(0)

    for (const secao of ['Sobre', 'Produtos', 'Contato', 'Sobre']) {
      await menu.getByRole('link', { name: secao, exact: true }).click()
      await expect(linkAtual(page)).toHaveText([secao])
      await expect(linkAtual(page)).toHaveCSS('background-color', 'rgb(243, 214, 211)')
    }

    await menu.getByRole('link', { name: /voltar ao início/ }).click()
    await expect(linkAtual(page)).toHaveCount(0)
  })
}

test('CA32: o destaque acompanha a rolagem, sem clicar no menu', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  for (const secao of ['Sobre', 'Produtos', 'Contato']) {
    const titulo = page.getByRole('heading', { level: 2, name: secao })
    await titulo.evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }))
    await expect(linkAtual(page)).toHaveText([secao])
  }
})

test('CA32: os links do menu nunca têm sublinhado', async ({ page }) => {
  await page.goto('/')
  for (const link of await page.getByRole('navigation').getByRole('link').all()) {
    await expect(link).toHaveCSS('text-decoration-line', 'none')
    await link.hover()
    await expect(link).toHaveCSS('text-decoration-line', 'none')
  }
})
