import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

const produtos = (page) => page.getByRole('region', { name: 'Produtos' })
const doces = (page) => produtos(page).getByRole('listitem')
const doce = (page, nome) => doces(page).filter({ hasText: nome })
const janela = (page, nome) => page.getByRole('dialog', { name: nome })

// A quantidade também é anunciada, então o aviso é achado pelo texto.
const avisoDe = (aberta) => aberta.getByRole('status').filter({ hasText: 'Adicionado' })

async function abrir(page, nome) {
  await produtos(page).getByRole('button', { name: nome }).click()
  await expect(janela(page, nome)).toBeVisible()
  return janela(page, nome)
}

test('CA05 e CA23: o que está no cardápio aparece no site', async ({ page }) => {
  await expect(doces(page)).toHaveCount(4)

  const comOpcoes = doce(page, 'Doce com dados reais')
  await expect(comOpcoes.getByRole('img', { name: 'Foto do doce real' })).toBeVisible()
  await expect(comOpcoes).toContainText('Descrição do doce real.')
  await expect(comOpcoes).toContainText(/a partir de R\$\s12,50/)

  const semOpcoes = doce(page, 'Doce com dados fictícios')
  await expect(semOpcoes).toContainText(/R\$\s9,00/)
  await expect(semOpcoes).not.toContainText('a partir de')
})

test('CA06: cada filtro mostra só a sua categoria e fica destacado', async ({ page }) => {
  const filtro = (nome) => produtos(page).getByRole('button', { name: nome, exact: true })
  await expect(filtro('Todos')).toHaveAttribute('aria-pressed', 'true')

  await filtro('Páscoa').click()
  await expect(doces(page)).toHaveCount(2)
  await expect(doce(page, 'Ovo')).toHaveCount(2)
  await expect(filtro('Páscoa')).toHaveAttribute('aria-pressed', 'true')
  await expect(filtro('Todos')).toHaveAttribute('aria-pressed', 'false')
  await expect(filtro('Páscoa')).toHaveCSS('background-color', 'rgb(29, 26, 24)')

  await filtro('Cookies').click()
  await expect(doces(page)).toHaveCount(2)
  await expect(doce(page, 'Doce com')).toHaveCount(2)

  await filtro('Todos').click()
  await expect(doces(page)).toHaveCount(4)
})

const formasDeFechar = {
  'pelo botão': (page) => page.getByRole('dialog').getByRole('button', { name: 'Fechar' }).click(),
  'com Esc': (page) => page.keyboard.press('Escape'),
  'clicando fora': (page) => page.mouse.click(4, 4),
}

for (const [forma, fechar] of Object.entries(formasDeFechar)) {
  test(`CA07: fechar ${forma} volta ao mesmo ponto do grid`, async ({ page }) => {
    const botao = produtos(page).getByRole('button', { name: 'Ovo à venda' })
    await botao.scrollIntoViewIfNeeded()
    const posicao = await page.evaluate(() => window.scrollY)
    expect(posicao).toBeGreaterThan(0)

    const aberta = await abrir(page, 'Ovo à venda')
    await expect(aberta).toContainText('Detalhes do sazonal.')

    await fechar(page)
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(botao).toBeFocused()
    expect(await page.evaluate(() => window.scrollY)).toBe(posicao)
  })
}

/** Clica no doce e mede a largura da janela a cada quadro, até ela parar. */
const medirAbertura = (page, nome) =>
  produtos(page)
    .getByRole('button', { name: nome })
    .evaluate(async (botao) => {
      const foto = botao.closest('li').querySelector('img').getBoundingClientRect()
      botao.click()
      const larguras = []
      const fim = performance.now() + 800
      while (performance.now() < fim) {
        await new Promise(requestAnimationFrame)
        const janela = document.querySelector('dialog')
        if (janela) larguras.push(janela.getBoundingClientRect().width)
      }
      return { foto: foto.width, primeira: larguras[0], ultima: larguras.at(-1) }
    })

test('CA07: a janela cresce a partir do card', async ({ page }) => {
  const { primeira, ultima } = await medirAbertura(page, 'Doce com dados reais')
  expect(primeira).toBeLessThan(ultima * 0.9)
  // No fim, nada da animação fica preso na janela.
  await expect(janela(page, 'Doce com dados reais')).toHaveCSS('transform', 'none')
  await expect(janela(page, 'Doce com dados reais')).toHaveCSS('clip-path', 'none')
})

test('CA21: com movimento reduzido, o card abre sem crescer', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const { primeira, ultima } = await medirAbertura(page, 'Doce com dados reais')
  expect(primeira).toBe(ultima)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('CA07: fechar no meio da abertura funciona, e o card abre de novo', async ({ page }) => {
  const botao = produtos(page).getByRole('button', { name: 'Doce com dados reais' })
  await botao.click()
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(botao).toBeFocused()
  await expect(page.locator('html')).not.toHaveCSS('overflow-y', 'hidden')

  const aberta = await abrir(page, 'Doce com dados reais')
  await expect(aberta).toHaveCSS('transform', 'none')
})

test('CA07: abrir um doce no instante em que outro fecha não o derruba', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await abrir(page, 'Doce com dados reais')
  // Fecha e clica no card antes de o navegador avisar que a janela fechou.
  await produtos(page)
    .getByRole('button', { name: 'Doce com dados reais', includeHidden: true })
    .evaluate((botao) => {
      document.querySelector('dialog').close()
      botao.click()
    })
  await page.waitForTimeout(300)
  await expect(janela(page, 'Doce com dados reais')).toBeVisible()
})

test('CA07: clicar dentro do card não o fecha', async ({ page }) => {
  const aberta = await abrir(page, 'Doce com dados reais')
  await aberta.getByText('Detalhes do doce real.').click()
  await expect(aberta).toBeVisible()
})

test('CA08: a opção muda o preço, e o carrinho recebe opção e quantidade', async ({ page }) => {
  const aberta = await abrir(page, 'Doce com dados reais')
  const adicionar = aberta.getByRole('button', { name: 'Adicionar ao carrinho' })
  const aviso = avisoDe(aberta)
  await expect(aberta).toContainText(/R\$\s44,00/)

  await aberta.getByRole('radio', { name: 'Unidade' }).check()
  await expect(aberta).toContainText(/R\$\s12,50/)
  await expect(aberta).not.toContainText(/R\$\s44,00/)

  // Não desce de 1.
  const diminuir = aberta.getByRole('button', { name: 'Diminuir quantidade' })
  await expect(diminuir).toBeDisabled()
  await diminuir.click({ force: true })
  await aberta.getByRole('button', { name: 'Aumentar quantidade' }).click()
  await adicionar.click()
  await expect(aviso).toHaveText('Adicionado. No carrinho: 2x Doce com dados reais (Unidade).')

  // A mesma opção soma, inclusive depois de fechar e abrir de novo.
  await page.keyboard.press('Escape')
  await abrir(page, 'Doce com dados reais')
  await aberta.getByRole('radio', { name: 'Unidade' }).check()
  await adicionar.click()
  await expect(aviso).toContainText('3x Doce com dados reais (Unidade)')

  // Outra opção é contada à parte.
  await aberta.getByRole('radio', { name: 'Caixa' }).check()
  await expect(aviso).toHaveCount(0)
  await adicionar.click()
  await expect(aviso).toContainText('1x Doce com dados reais (Caixa)')
})

for (const tela of [{ width: 360, height: 560 }, { width: 740, height: 360 }]) {
  test(`em ${tela.width} x ${tela.height}, preço, confirmação e fechar ficam à vista`, async ({ page }) => {
    await page.setViewportSize(tela)
    const aberta = await abrir(page, 'Doce com dados reais')
    await aberta.getByRole('button', { name: 'Adicionar ao carrinho' }).click()
    await expect(avisoDe(aberta)).toBeInViewport({ ratio: 1 })
    await expect(aberta.getByText(/R\$\s44,00/)).toBeInViewport({ ratio: 1 })

    await aberta.evaluate((el) => el.scrollTo(0, el.scrollHeight))
    await expect(aberta.getByRole('button', { name: 'Fechar' })).toBeInViewport({ ratio: 1 })
    await expect(avisoDe(aberta)).toBeInViewport({ ratio: 1 })
  })
}

test('um doce com uma só opção não mostra seletor', async ({ page }) => {
  const aberta = await abrir(page, 'Doce com dados fictícios')
  await expect(aberta.getByRole('radio')).toHaveCount(0)
  await aberta.getByRole('button', { name: 'Adicionar ao carrinho' }).click()
  await expect(avisoDe(aberta)).toHaveText(
    'Adicionado. No carrinho: 1x Doce com dados fictícios.',
  )
})

test('CA09: doce sazonal só pode ser adicionado com a venda ligada', async ({ page }) => {
  await expect(doce(page, 'Ovo fora de época')).toContainText('Volta na Páscoa')
  await expect(doce(page, 'Ovo à venda')).not.toContainText('Volta na Páscoa')

  const desligado = await abrir(page, 'Ovo fora de época')
  await expect(desligado).toContainText('Volta na Páscoa')
  await expect(desligado.getByRole('button')).toHaveCount(1) // só o de fechar
  await page.keyboard.press('Escape')

  const ligado = await abrir(page, 'Ovo à venda')
  await ligado.getByRole('button', { name: 'Adicionar ao carrinho' }).click()
  await expect(avisoDe(ligado)).toContainText('1x Ovo à venda')
})

test('CA24: só o doce com dados fictícios leva a marca "Exemplo"', async ({ page }) => {
  const marca = (area) => area.getByText('Exemplo', { exact: true })
  await expect(marca(doce(page, 'Doce com dados fictícios'))).toBeVisible()
  await expect(marca(doce(page, 'Doce com dados reais'))).toHaveCount(0)

  await expect(marca(await abrir(page, 'Doce com dados fictícios'))).toBeVisible()
})
