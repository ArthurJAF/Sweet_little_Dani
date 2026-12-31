import { corte, desenharMetade, sorteio } from './desenhoDoCookie.js'

const RECHEIOS = [
  { nome: 'chocolate', escuro: '#4a2414', claro: '#7a4327' },
  { nome: 'caramelo', escuro: '#b8691b', claro: '#e6a04a' },
  { nome: 'chocolate branco', escuro: '#efe0c0', claro: '#fffaf0' },
]
const MASSA = ['#d9a35c', '#a86d35', '#f0cf98']
const VOLTA = Math.PI * 2

const TOTAL_DE_FIOS = 11
const FOLGA_DO_TOQUE = 6 // Pixels que o dedo pode tremer sem virar puxada.
const ESPERA_ENTRE_TOQUES = 900 // Depois disso sem tocar, as metades se juntam.

/**
 * Jogo do cookie: puxar as metades estica o recheio até ele arrebentar.
 *
 * - area: onde se puxa. fios: canvas do recheio. metades: [esquerda, direita],
 *   cada uma com o próprio canvas.
 * - aberto: começa já partido, para quem mostrou os contatos antes de o jogo carregar.
 * - aoAbrir: avisa que o recheio arrebentou.
 */
export default function criarPuxaRecheio({ area, fios: telaDosFios, metades, aberto, aoAbrir }) {
  const c = telaDosFios.getContext('2d')
  const pouco = window.matchMedia('(prefers-reduced-motion: reduce)')
  const fim = new AbortController()

  let partido = aberto
  let rodada = 0

  // Medidas em pixels. A abertura máxima arrebenta o recheio; a final é onde o cookie descansa.
  let R, largura, altura, centroX, centroY, densidade, aberturaMaxima, aberturaFinal

  let abertura = 0
  let velocidade = 0
  let puxada = 0 // Quanto a pessoa puxou; a abertura corre atrás, com resistência.
  let soltarEm = 0
  let fios = []
  let migalhas = []

  let quadro = 0
  let anterior = 0
  let agora = 0

  function medir() {
    largura = area.clientWidth
    altura = area.clientHeight
    centroX = largura / 2
    centroY = altura / 2
    densidade = Math.min(2, window.devicePixelRatio || 1)
    R = Math.min(altura * 0.43, largura * 0.27)
    aberturaMaxima = Math.min(R * 1.35, largura - 2.1 * R)
    aberturaFinal = Math.min(R * 0.95, aberturaMaxima)

    telaDosFios.width = Math.round(largura * densidade)
    telaDosFios.height = Math.round(altura * densidade)
    metades.forEach((metade, i) => {
      metade.style.width = `${R * 1.1}px`
      metade.style.height = `${R * 2.2}px`
      metade.style.left = `${i ? centroX : centroX - R * 1.1}px`
      desenharMetade(metade.querySelector('canvas'), {
        lado: i ? 1 : -1,
        R,
        densidade,
        recheio: RECHEIOS[rodada].escuro,
      })
    })

    const r = sorteio(11 + rodada)
    fios = Array.from({ length: TOTAL_DE_FIOS }, (_, i) => ({
      y: (-0.8 + i * 0.16) * R,
      grossura: R * (0.1 + r() * 0.06),
      // Parte da abertura máxima que o fio aguenta. O do meio é o último.
      limite: i === 5 ? 1 : 0.42 + r() * 0.5,
      queda: 0.06 + r() * 0.14,
      fase: r() * 6,
      partido: false,
      resto: 0,
      velocidade: 0,
    }))
    puxada = 0
    velocidade = 0
    abertura = partido ? aberturaFinal : 0
    if (partido) {
      for (const fio of fios) {
        fio.partido = true
        fio.resto = R * fio.queda * 0.7
      }
    }
    area.dataset.recheio = RECHEIOS[rodada].nome
    desenhar()
  }

  const inclinacao = () =>
    (partido ? -0.09 : -0.04) * Math.min(1.3, Math.max(0, abertura / aberturaMaxima))

  /** Ponto da borda partida, já com a posição e a inclinação da metade. */
  function pontoDaBorda(lado, y) {
    const angulo = inclinacao() * -lado
    const eixo = lado * 0.5 * R
    const dx = corte(y, R) - eixo
    return [
      centroX + (lado * abertura) / 2 + eixo + dx * Math.cos(angulo) - y * Math.sin(angulo),
      centroY + dx * Math.sin(angulo) + y * Math.cos(angulo),
    ]
  }

  function desenhar() {
    metades.forEach((metade, i) => {
      const lado = i ? 1 : -1
      metade.style.transform = `translateX(${(lado * abertura) / 2}px) translateY(-50%) rotate(${inclinacao() * -lado}rad)`
    })

    c.setTransform(densidade, 0, 0, densidade, 0, 0)
    c.clearRect(0, 0, largura, altura)
    if (abertura > 1) {
      for (const fio of fios) {
        const pontas = [pontoDaBorda(-1, fio.y), pontoDaBorda(1, fio.y)]
        if (fio.partido) desenharRestos(fio, pontas)
        else desenharFio(fio, pontas)
      }
    }
    for (const { x, y, giro, tamanho, cor } of migalhas) {
      c.save()
      c.translate(x, y)
      c.rotate(giro)
      c.fillStyle = cor
      c.fillRect(-tamanho / 2, -tamanho / 2, tamanho, tamanho * 0.75)
      c.restore()
    }
  }

  function desenharFio(fio, [[x1, y1], [x2, y2]]) {
    const { escuro, claro } = RECHEIOS[rodada]
    const e = fio.grossura
    const esforco = abertura / (aberturaMaxima * fio.limite)
    // Afina no meio conforme estica e treme quando está perto de arrebentar.
    const meio = Math.max(1.1, e * Math.max(0, 1 - esforco) ** 1.4)
    const tremor =
      esforco > 0.7 && !pouco.matches
        ? Math.sin(agora * 0.05 + fio.fase) * (esforco - 0.7) * 6
        : 0
    const mx = (x1 + x2) / 2
    const my = (y1 + y2) / 2 + abertura * fio.queda * 2 + tremor
    const curva = 2 * meio - e

    c.fillStyle = escuro
    c.beginPath()
    c.moveTo(x1 - 3, y1 - e)
    c.lineTo(x1, y1 - e)
    c.quadraticCurveTo(mx, my - curva, x2, y2 - e)
    c.lineTo(x2 + 3, y2 - e)
    c.lineTo(x2 + 3, y2 + e)
    c.lineTo(x2, y2 + e)
    c.quadraticCurveTo(mx, my + curva, x1, y1 + e)
    c.lineTo(x1 - 3, y1 + e)
    c.fill()

    c.strokeStyle = claro
    c.globalAlpha = 0.7
    c.lineWidth = Math.min(2.2, meio * 0.5 + 0.4)
    c.beginPath()
    c.moveTo(x1, y1 - e * 0.45)
    c.quadraticCurveTo(mx, my - curva * 0.45, x2, y2 - e * 0.45)
    c.stroke()
    c.globalAlpha = 1
  }

  /** Depois de arrebentar, sobra um pingo pendurado em cada metade. */
  function desenharRestos(fio, [esquerda, direita]) {
    const e = fio.grossura
    c.fillStyle = RECHEIOS[rodada].escuro
    for (const [[x, y], s] of [[esquerda, 1], [direita, -1]]) {
      const pontaX = x + s * fio.resto
      const pontaY = y + fio.resto * 0.35 + fio.queda * R * 1.1
      c.beginPath()
      c.moveTo(x - s * 3, y - e)
      c.quadraticCurveTo(x + s * fio.resto * 0.4, y - e * 0.2, pontaX, pontaY)
      c.quadraticCurveTo(x + s * fio.resto * 0.4, y + e * 0.9, x - s * 3, y + e)
      c.fill()
      c.beginPath()
      c.arc(pontaX, pontaY, 2.6, 0, VOLTA)
      c.fill()
    }
  }

  function espalhar(x, y, quantas, cores) {
    if (pouco.matches) return
    for (let i = 0; i < quantas; i++) {
      migalhas.push({
        x,
        y: y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 260,
        vy: -60 - Math.random() * 220,
        giro: Math.random() * 6,
        tamanho: 2 + Math.random() * 5,
        cor: cores[i % cores.length],
      })
    }
  }

  function arrebentar(fio) {
    fio.partido = true
    fio.resto = abertura * 0.42
    fio.velocidade = 0
    const [x, y] = pontoDaBorda(-1, fio.y)
    espalhar(x + abertura / 2, y, 2, [RECHEIOS[rodada].escuro])
  }

  function partir() {
    partido = true
    puxada = 0
    soltarEm = 0
    for (const fio of fios) if (!fio.partido) arrebentar(fio)
    for (let i = -4; i <= 4; i++) {
      for (const lado of [-1, 1]) espalhar(...pontoDaBorda(lado, i * R * 0.2), 3, MASSA)
    }
    aoAbrir()
  }

  // Quanto mais se puxa, mais o recheio resiste.
  const aberturaDaPuxada = () => aberturaMaxima * 1.15 * (1 - Math.exp(-puxada / (0.5 * R)))

  function andar(momento) {
    const dt = Math.min(0.032, Math.max(0, momento - anterior) / 1000)
    anterior = momento
    agora = momento

    if (soltarEm && momento > soltarEm) {
      puxada = 0
      soltarEm = 0
    }
    const alvo = partido ? aberturaFinal : aberturaDaPuxada()
    const [mola, freio] = partido ? [130, pouco.matches ? 30 : 9] : puxada ? [340, 30] : [190, 10]
    velocidade += ((alvo - abertura) * mola - velocidade * freio) * dt
    abertura += velocidade * dt
    if (abertura < 0) {
      abertura = 0
      velocidade *= -0.3
    }

    for (const fio of fios) {
      if (!partido && !fio.partido && fio.limite < 1 && abertura > aberturaMaxima * fio.limite) {
        arrebentar(fio)
      }
      if (fio.partido) {
        fio.velocidade += ((R * fio.queda * 0.7 - fio.resto) * 160 - fio.velocidade * 11) * dt
        fio.resto = Math.max(2, fio.resto + fio.velocidade * dt)
      }
    }
    if (!partido) {
      if (abertura >= aberturaMaxima) partir()
      // Juntou de novo: o recheio volta a grudar.
      else if (abertura < R * 0.06) for (const fio of fios) fio.partido = false
    }

    for (const m of migalhas) {
      m.vy += 900 * dt
      m.x += m.vx * dt
      m.y += m.vy * dt
      m.giro += 6 * dt
    }
    migalhas = migalhas.filter((m) => m.y < altura + 10)

    desenhar()
    const parado = Math.abs(velocidade) < 0.5 && Math.abs(alvo - abertura) < 0.3
    quadro = parado && !puxada && !migalhas.length ? 0 : requestAnimationFrame(andar)
  }

  function acordar() {
    if (quadro) return
    anterior = performance.now()
    quadro = requestAnimationFrame(andar)
  }

  /** Abre sem precisar puxar. */
  function abrir() {
    if (partido) return
    if (pouco.matches) {
      partir()
      medir()
    } else {
      puxada = R * 3
      soltarEm = 0
      acordar()
    }
  }

  /** Cookie novo, com o próximo recheio. */
  function assarOutro() {
    partido = false
    soltarEm = 0
    migalhas = []
    rodada = (rodada + 1) % RECHEIOS.length
    medir()
  }

  let toque = null

  const ouvir = (evento, funcao) => area.addEventListener(evento, funcao, { signal: fim.signal })

  ouvir('pointerdown', (evento) => {
    if (partido || toque || evento.button !== 0) return
    const { left, top } = area.getBoundingClientRect()
    const x = evento.clientX - left - centroX
    const y = evento.clientY - top - centroY
    if (Math.abs(x) > R + abertura || Math.abs(y) > R) return
    toque = {
      id: evento.pointerId,
      x: evento.clientX,
      lado: x < 0 ? -1 : 1,
      puxadaAntes: puxada,
      puxou: false,
    }
    soltarEm = 0
    area.setPointerCapture(evento.pointerId)
    area.toggleAttribute('data-puxando', true)
  })

  ouvir('pointermove', (evento) => {
    if (evento.pointerId !== toque?.id || partido) return
    const distancia = (evento.clientX - toque.x) * toque.lado
    if (Math.abs(distancia) > FOLGA_DO_TOQUE) toque.puxou = true
    if (!toque.puxou) return
    puxada = Math.max(0, toque.puxadaAntes + distancia)
    acordar()
  })

  const largar = (evento) => {
    if (evento.pointerId !== toque?.id) return
    // O navegador cancela o toque quando o dedo está rolando a página.
    const soltou = evento.type === 'pointerup'
    if (soltou && !toque.puxou && !partido) {
      puxada = toque.puxadaAntes + R * 0.28
      soltarEm = performance.now() + ESPERA_ENTRE_TOQUES
    } else if (!soltou || aberturaDaPuxada() < aberturaMaxima * 1.02) {
      puxada = 0
    }
    // Senão, foi um puxão rápido e forte: o recheio ainda vai esticar e arrebentar.
    toque = null
    area.toggleAttribute('data-puxando', false)
    acordar()
  }
  ouvir('pointerup', largar)
  ouvir('pointercancel', largar)

  medir()

  // Na primeira vez que aparece inteiro na tela, abre uma fresta para convidar a puxar.
  const convite = new IntersectionObserver(
    ([entrada]) => {
      if (!entrada.isIntersecting) return
      convite.disconnect()
      if (partido || puxada || pouco.matches) return
      puxada = R * 0.16
      soltarEm = performance.now() + 450
      acordar()
    },
    { threshold: 0.9 },
  )
  convite.observe(area)

  // Só a largura importa: no celular, a barra do navegador muda a altura da tela toda hora.
  const tamanho = new ResizeObserver(() => {
    if (area.clientWidth !== largura) medir()
  })
  tamanho.observe(area)

  return {
    abrir,
    assarOutro,
    destruir() {
      fim.abort()
      convite.disconnect()
      tamanho.disconnect()
      cancelAnimationFrame(quadro)
    },
  }
}
