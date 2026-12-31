import { animate } from 'motion/mini'

const ABERTA = { transform: 'translate(0px, 0px) scale(1)', clipPath: 'inset(0px 0px 0px 0px)' }
const SUAVE = [0.22, 1, 0.36, 1]

const semMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Posição em que a foto da janela cobre exatamente a foto do card, com o resto da
 * janela recortado. A escala é a mesma nos dois eixos, para nada deformar.
 */
function medirPartida(janela, origem) {
  const j = janela.getBoundingClientRect()
  const f = janela.querySelector('[data-foto-que-cresce]').getBoundingClientRect()
  const o = origem.getBoundingClientRect()

  const escala = Math.max(o.width / f.width, o.height / f.height)
  const largura = o.width / escala
  const altura = o.height / escala
  const esquerda = f.left - j.left + (f.width - largura) / 2
  const topo = f.top - j.top + (f.height - altura) / 2

  const x = o.left - j.left - esquerda * escala
  const y = o.top - j.top - topo * escala
  const recorte = [topo, j.width - esquerda - largura, j.height - topo - altura, esquerda]
  return {
    transform: `translate(${x}px, ${y}px) scale(${escala})`,
    clipPath: `inset(${recorte.map((lado) => `${lado}px`).join(' ')})`,
  }
}

/** Faz a janela crescer a partir da foto do card e voltar para ela. */
export function criarCrescimento(janela, origem) {
  let partida = null
  let animacao = null

  const limpar = () => {
    animacao?.cancel()
    animacao = null
    janela.style.transform = ''
    janela.style.clipPath = ''
  }

  return {
    limpar,

    async abrir() {
      if (semMovimento()) return
      partida = medirPartida(janela, origem)
      const esta = animate(
        janela,
        {
          transform: [partida.transform, ABERTA.transform],
          clipPath: [partida.clipPath, ABERTA.clipPath],
        },
        { duration: 0.45, ease: SUAVE },
      )
      animacao = esta
      await esta
      if (animacao === esta) limpar()
    },

    async fechar() {
      if (semMovimento() || !origem.isConnected) return
      if (animacao) {
        // Fechou enquanto abria: volta do ponto em que está.
        const { transform, clipPath } = getComputedStyle(janela)
        animacao.cancel()
        Object.assign(janela.style, { transform, clipPath })
      } else {
        // A tela pode ter mudado de tamanho desde a abertura.
        janela.scrollTop = 0
        partida = medirPartida(janela, origem)
        Object.assign(janela.style, ABERTA)
      }
      const { transform, clipPath } = janela.style
      animacao = animate(
        janela,
        { transform: [transform, partida.transform], clipPath: [clipPath, partida.clipPath] },
        { duration: 0.3, ease: SUAVE },
      )
      await animacao
    },
  }
}
