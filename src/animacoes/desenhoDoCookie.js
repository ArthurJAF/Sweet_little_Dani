/** Desenha as metades do cookie. `R` é o raio dele, em pixels. */

const VOLTA = Math.PI * 2

/** Sorteio que sempre dá a mesma sequência, para o cookie não mudar a cada desenho. */
export function sorteio(semente) {
  let s = semente
  return () => {
    s = (Math.imul(s ^ (s >>> 15), 2246822507) + 0x6d2b79f5) | 0
    return (s >>> 0) / 4294967296
  }
}

/** Linha irregular em que o cookie se parte: quanto ela foge do centro na altura `y`. */
export const corte = (y, R) =>
  R *
  (0.05 * Math.sin((y / R) * 7) +
    0.035 * Math.sin((y / R) * 17 + 1) +
    0.02 * Math.sin((y / R) * 31))

/** Borda redonda, mas torta, como a de um cookie feito à mão. */
const raio = (angulo, R) =>
  R *
  (1 + 0.02 * Math.sin(3 * angulo) + 0.014 * Math.sin(5 * angulo + 1) + 0.01 * Math.sin(9 * angulo))

/** `lado` é -1 para a metade da esquerda e 1 para a da direita. */
export function desenharMetade(canvas, { lado, R, densidade, recheio }) {
  const tamanho = R * 2.2
  const c = canvas.getContext('2d')
  const r = sorteio(77)
  const pontoNoCookie = (alcance = 1) => {
    const angulo = r() * VOLTA
    const distancia = Math.sqrt(r()) * R * alcance
    return [Math.cos(angulo) * distancia, Math.sin(angulo) * distancia]
  }

  canvas.width = canvas.height = Math.round(tamanho * densidade)
  canvas.style.width = canvas.style.height = `${tamanho}px`
  canvas.style.left = `${lado < 0 ? 0 : -tamanho / 2}px`
  const centro = (tamanho / 2) * densidade
  c.setTransform(densidade, 0, 0, densidade, centro, centro)

  // Só o que está deste lado do corte.
  c.beginPath()
  for (let y = -tamanho / 2; y <= tamanho / 2; y += 2) c.lineTo(corte(y, R), y)
  c.lineTo(lado * tamanho, tamanho / 2)
  c.lineTo(lado * tamanho, -tamanho / 2)
  c.closePath()
  c.clip()

  c.beginPath()
  for (let a = 0; a < VOLTA; a += 0.04) {
    c.lineTo(Math.cos(a) * raio(a, R), Math.sin(a) * raio(a, R))
  }
  c.closePath()
  c.clip()

  const massa = c.createRadialGradient(-R * 0.25, -R * 0.3, R * 0.1, 0, 0, R * 1.04)
  massa.addColorStop(0, '#ecc080')
  massa.addColorStop(0.62, '#d9a35c')
  massa.addColorStop(0.9, '#bd8140')
  massa.addColorStop(1, '#94592a')
  c.fillStyle = massa
  c.fillRect(-tamanho, -tamanho, 2 * tamanho, 2 * tamanho)

  // Relevo
  for (let i = 0; i < 70; i++) {
    const [x, y] = pontoNoCookie()
    const t = R * (0.05 + r() * 0.12)
    c.fillStyle = r() < 0.5 ? 'rgb(255 226 170 / 0.16)' : 'rgb(130 75 30 / 0.1)'
    c.beginPath()
    c.ellipse(x, y, t, t * 0.6, r() * 3, 0, VOLTA)
    c.fill()
  }

  // Grãos
  for (let i = 0; i < 900; i++) {
    const [x, y] = pontoNoCookie()
    c.fillStyle = r() < 0.5 ? 'rgb(255 236 195 / 0.4)' : 'rgb(110 60 22 / 0.28)'
    c.fillRect(x, y, 1 + r() * 1.4, 1 + r() * 1.4)
  }

  // Rachaduras
  c.strokeStyle = 'rgb(120 68 28 / 0.5)'
  c.lineCap = 'round'
  for (let i = 0; i < 9; i++) {
    let angulo = r() * VOLTA
    const distancia = R * (0.45 + r() * 0.4)
    let x = Math.cos(angulo) * distancia
    let y = Math.sin(angulo) * distancia
    c.lineWidth = 0.8 + r() * 1.4
    c.beginPath()
    c.moveTo(x, y)
    for (let k = 0; k < 4; k++) {
      angulo += (r() - 0.5) * 1.6
      x += Math.cos(angulo) * R * 0.07
      y += Math.sin(angulo) * R * 0.07
      c.lineTo(x, y)
    }
    c.stroke()
  }

  // Pedaços de chocolate, sem encostar um no outro
  const postos = []
  for (let i = 0; i < 400 && postos.length < 19; i++) {
    const [x, y] = pontoNoCookie(0.86)
    if (postos.some(([px, py]) => Math.hypot(px - x, py - y) < R * 0.27)) continue
    postos.push([x, y])
    const t = R * (0.06 + r() * 0.055)
    c.save()
    c.translate(x, y)
    c.rotate(r() * 3)
    c.fillStyle = 'rgb(90 45 15 / 0.35)'
    c.beginPath()
    c.ellipse(1, 2.5, t * 1.12, t, 0, 0, VOLTA)
    c.fill()
    c.fillStyle = '#42210f'
    c.beginPath()
    c.roundRect(-t, -t * 0.8, t * 2, t * 1.6, t * 0.5)
    c.fill()
    c.fillStyle = 'rgb(255 220 190 / 0.28)'
    c.beginPath()
    c.ellipse(-t * 0.3, -t * 0.35, t * 0.45, t * 0.18, -0.3, 0, VOLTA)
    c.fill()
    c.restore()
  }

  // Miolo e recheio na parte partida
  c.lineJoin = 'round'
  for (const [largura, cor] of [[R * 0.2, '#f0cf98'], [R * 0.11, recheio]]) {
    c.strokeStyle = cor
    c.lineWidth = largura
    c.beginPath()
    for (let y = -R * 0.97; y <= R * 0.97; y += 3) {
      c.lineTo(corte(y, R) + lado * Math.sin(y * 0.9) * 1.2, y)
    }
    c.stroke()
  }
}
