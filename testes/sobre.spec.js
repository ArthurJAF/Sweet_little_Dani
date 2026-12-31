import { expect, test } from '@playwright/test'

import { posicaoDaCarta } from '../src/animacoes/voltaDoDeck.js'
import { arrastarComToque, centroDo } from './apoio.js'

const sobre = (page) => page.getByRole('region', { name: 'Sobre' })
const frase = (page) => sobre(page).getByRole('status')
const contagem = (page) => sobre(page).getByRole('group', { name: 'Passar as fotos' })
const deck = (page) => sobre(page).locator('.deck')

const PRIMEIRA = /engenheira, confeiteira/
const SEGUNDA = /apaixonada por cookies/
const ULTIMA = /combine a data/

/** Vista de cima, cada carta é um traço. Diz se um corta o outro ou passa por dentro dele. */
function atravessa(caminhoA, caminhoB) {
  const pontas = ({ x, z, giro }) => {
    const angulo = (giro * Math.PI) / 180
    const [dx, dz] = [Math.cos(angulo) / 2, -Math.sin(angulo) / 2]
    return [[x - dx, z - dz], [x + dx, z + dz]]
  }
  const lado = ([ax, az], [bx, bz], [px, pz]) => (bx - ax) * (pz - az) - (bz - az) * (px - ax)
  const corta = ([a, b], [c, d]) =>
    lado(a, b, c) * lado(a, b, d) < 0 && lado(c, d, a) * lado(c, d, b) < 0

  let anterior
  for (let i = 0; i <= 2000; i++) {
    const [a, b] = [pontas(caminhoA(i / 2000)), pontas(caminhoB(i / 2000))]
    if (corta(a, b)) return true
    // Paralelas nunca se cortam: compara de que lado cada ponta estava no instante anterior.
    const lados = a.map((ponta) => Math.sign(lado(...b, ponta)))
    if (anterior && lados.every((l, k) => l === -anterior[k])) return true
    anterior = lados
  }
  return false
}

test.beforeEach(async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  await deck(page).evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
})

test('CA04: sem passar fotos, mostra a Dani, a loja, os doces e a encomenda', async ({ page }) => {
  const foto = sobre(page).getByRole('img', { name: /Dani/ })
  await expect(foto).toBeVisible()
  await expect.poll(() => foto.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0)

  const loja = sobre(page).getByText('Na Sweet Little Dani')
  await expect(loja).toBeVisible()
  for (const texto of ['encomenda', 'cookies', 'bolos', 'torta de cookie', 'ovo de Páscoa de cookie']) {
    await expect(loja).toContainText(texto)
  }
})

test('CA27: as setas trocam foto e frase, e dão a volta', async ({ page }) => {
  const proxima = sobre(page).getByRole('button', { name: 'Próxima foto' })
  const anterior = sobre(page).getByRole('button', { name: 'Foto anterior' })
  await expect(frase(page)).toHaveText(PRIMEIRA)
  // Só a foto da frente é lida pelo leitor de tela.
  await expect(sobre(page).getByRole('img')).toHaveCount(1)

  await proxima.click()
  await expect(frase(page)).toHaveText(SEGUNDA)
  await expect(sobre(page).getByRole('img', { name: /nozes/ })).toBeVisible()
  await expect(contagem(page)).toContainText('2 de 5')

  await anterior.click()
  await anterior.click()
  await expect(frase(page)).toHaveText(ULTIMA)
  await proxima.click()
  await expect(frase(page)).toHaveText(PRIMEIRA)
})

test('CA27: clicar passa a foto, e arrastar passa para os dois lados', async ({ page }) => {
  await deck(page).click()
  await expect(frase(page)).toHaveText(SEGUNDA)

  const { x, y } = await centroDo(deck(page))
  const arrastar = async (dx) => {
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + dx, y, { steps: 5 })
    await page.mouse.up()
  }
  await arrastar(80)
  await expect(frase(page)).toHaveText(PRIMEIRA)
  await arrastar(-80)
  await expect(frase(page)).toHaveText(SEGUNDA)
})

test('CA27 e CA29: o dedo passa para o lado, e na vertical só rola a página', async ({ page, hasTouch }) => {
  test.skip(!hasTouch, 'O toque só existe no tamanho de celular.')
  const rolagem = () => page.evaluate(() => window.scrollY)
  const antes = await rolagem()

  await arrastarComToque(page, deck(page), -90, 0)
  await expect(frase(page)).toHaveText(SEGUNDA)
  expect(await rolagem()).toBe(antes)

  await arrastarComToque(page, deck(page), 0, -120)
  await expect.poll(rolagem).toBeGreaterThan(antes + 50)
  await expect(frase(page)).toHaveText(SEGUNDA)
})

test('CA27: o deck não passa sozinho, e trocar de foto não move o resto', async ({ page }) => {
  const altura = () => sobre(page).evaluate((el) => el.offsetHeight)
  const antes = await altura()
  await page.waitForTimeout(3000)
  await expect(frase(page)).toHaveText(PRIMEIRA)
  for (let i = 0; i < 4; i++) {
    await sobre(page).getByRole('button', { name: 'Próxima foto' }).click()
    expect(await altura()).toBe(antes)
  }
})

test('CA33: a cada troca, as palavras sobem em sequência e terminam no lugar', async ({ page }) => {
  // Quanto cada palavra está abaixo do lugar dela, no mesmo instante.
  const alturas = () =>
    frase(page).evaluate((el) =>
      [...el.querySelectorAll('.palavra')].map(
        (palavra) =>
          palavra.firstChild.getBoundingClientRect().top - palavra.getBoundingClientRect().top,
      ),
    )
  const noLugar = async () => (await alturas()).every((altura) => Math.abs(altura) < 0.5)
  const passar = () =>
    sobre(page).evaluate(async (el) => {
      el.querySelector('[aria-label="Próxima foto"]').click()
      await new Promise((pronto) => setTimeout(pronto, 150))
    })

  await expect.poll(noLugar).toBe(true)
  await passar()
  const subindo = await alturas()
  expect(subindo.at(-1)).toBeGreaterThan(15)
  expect(subindo[0]).toBeLessThan(subindo.at(-1))
  await expect.poll(noLugar).toBe(true)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await passar()
  expect(await noLugar()).toBe(true)
})

test('CA21: com movimento reduzido, a foto troca na hora', async ({ page }) => {
  // Lê o deck logo depois do clique, antes do próximo quadro.
  const mudouNaHora = () =>
    sobre(page).evaluate(async (el) => {
      const carta = el.querySelectorAll('.carta')[1]
      el.querySelector('[aria-label="Próxima foto"]').click()
      await new Promise((pronto) => setTimeout(pronto))
      const logo = carta.style.transform
      await new Promise((pronto) => setTimeout(pronto, 1800))
      return logo === carta.style.transform
    })
  expect(await mudouNaHora()).toBe(false)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(await mudouNaHora()).toBe(true)
})

test('CA27: a foto que passa dá a volta sem atravessar nenhuma outra', () => {
  for (const total of [2, 3, 4, 5, 6, 8]) {
    const caminho = (indice) => (t) => posicaoDaCarta(indice, t, total)
    for (let outra = 1; outra < total; outra++) {
      expect(atravessa(caminho(0), caminho(outra)), `foto ${outra + 1} de ${total}`).toBe(false)
    }
  }
  // A conferência reconhece o defeito antigo: ir em linha reta até o fundo.
  const reta = (t) => ({ x: 1.24 * t, z: -2 * t, giro: -24 })
  expect(atravessa(reta, (t) => posicaoDaCarta(1, t, 5))).toBe(true)
})

for (const [sentido, botao, cliques] of [
  ['para a frente', 'Próxima foto', 1],
  ['para trás', 'Foto anterior', 1],
  ['com toques rápidos', 'Próxima foto', 7],
]) {
  test(`CA27: ${sentido}, a foto mostra o verso branco e termina de frente`, async ({ page }) => {
    const resultado = await sobre(page).evaluate(
      async (el, { botao, cliques }) => {
        const cartas = [...el.querySelectorAll('.carta')]
        const alvo = el.querySelector(`[aria-label="${botao}"]`)
        let versos = 0
        let menorX = Infinity
        const inicio = performance.now()
        for (let feitos = 0; performance.now() - inicio < 2800; ) {
          if (feitos < cliques && performance.now() - inicio > feitos * 120) {
            alvo.click()
            feitos++
          }
          await new Promise(requestAnimationFrame)
          versos = Math.max(versos, cartas.filter((c) => c.hasAttribute('data-verso')).length)
          for (const carta of cartas) menorX = Math.min(menorX, carta.getBoundingClientRect().left)
        }
        const frente = cartas.findIndex((c) => c.getAttribute('aria-hidden') === 'false')
        const larguras = cartas.map((c) => c.getBoundingClientRect().width)
        return {
          versos,
          menorX,
          versosNoFim: cartas.filter((c) => c.hasAttribute('data-verso')).length,
          maiorNaFrente: larguras.indexOf(Math.max(...larguras)) === frente,
          frente,
        }
      },
      { botao, cliques },
    )
    expect(resultado).toMatchObject({
      versos: 1, // Aparece, e nunca há duas fotos girando ao mesmo tempo.
      versosNoFim: 0,
      maiorNaFrente: true,
      frente: { 'para a frente': 1, 'para trás': 4, 'com toques rápidos': 2 }[sentido],
    })
    // Durante o giro, a foto não sai da tela.
    expect(resultado.menorX).toBeGreaterThanOrEqual(0)
  })
}

for (const largura of [360, 768, 1366, 1920]) {
  test(`o Sobre cabe na tela em ${largura} px, com o deck inteiro à vista`, async ({ page }) => {
    // Sem a transição, a medida não pega uma carta no meio do caminho.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width: largura, height: 800 })
    const larguraDaPagina = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(larguraDaPagina).toBeLessThanOrEqual(largura)

    const sobras = await sobre(page).evaluate((el) => {
      const area = el.querySelector('.deck').getBoundingClientRect()
      return [...el.querySelectorAll('.carta')].map((carta) => {
        const { left, right } = carta.getBoundingClientRect()
        return Math.max(area.left - left, right - area.right)
      })
    })
    expect(Math.max(...sobras)).toBeLessThanOrEqual(1)
  })
}
