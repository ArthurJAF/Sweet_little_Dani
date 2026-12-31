/**
 * Caminho das cartas do deck. As medidas são em larguras da carta: x para a
 * direita, z para perto de quem olha, giro em graus.
 */
const PERSPECTIVA = 3.7
const OLHO = 1.13 // Ponto de fuga, a partir da borda esquerda do deck.
export const RECUO = 0.2 // Espaço à esquerda, para a carta girar sem sair da tela.

const suave = (t) => {
  const u = Math.min(1, Math.max(0, t))
  return u * u * (3 - 2 * u)
}

const naFila = (lugar) => ({ x: 0.31 * lugar, z: -0.5 * lugar, giro: -24 })

/** Sai pela esquerda, mostra o verso, passa por trás de todas e entra no fim da fila. */
function naVolta(t, total) {
  const fim = naFila(total - 1)
  const pontos = [
    { t: 0, ...naFila(0) },
    { t: 0.4, x: -0.5, z: -0.1, giro: -100 },
    { t: 0.78, x: -0.1, z: fim.z - 0.75, giro: -215 },
    { t: 1, ...fim, giro: -384 },
  ]
  const i = t < pontos[1].t ? 0 : t < pontos[2].t ? 1 : 2
  const [a, b] = [pontos[i], pontos[i + 1]]
  const intervalo = b.t - a.t
  const u = (t - a.t) / intervalo

  // Curva que passa pelos pontos sem quinas e para nas duas pontas.
  const inclinacao = (j, eixo) =>
    j === 0 || j === 3
      ? 0
      : (pontos[j + 1][eixo] - pontos[j - 1][eixo]) / (pontos[j + 1].t - pontos[j - 1].t)
  const valor = (eixo) =>
    (2 * u ** 3 - 3 * u ** 2 + 1) * a[eixo] +
    (u ** 3 - 2 * u ** 2 + u) * intervalo * inclinacao(i, eixo) +
    (3 * u ** 2 - 2 * u ** 3) * b[eixo] +
    (u ** 3 - u ** 2) * intervalo * inclinacao(i + 1, eixo)

  return { x: valor('x'), z: valor('z'), giro: valor('giro') }
}

/**
 * Onde fica cada carta quando o deck está em `posicao`. Nos números inteiros, o
 * deck está parado; entre eles, só uma carta dá a volta e as outras andam na fila.
 */
export function posicaoDaCarta(indice, posicao, total) {
  const base = Math.floor(posicao)
  const parte = posicao - base
  const lugar = (((indice - base) % total) + total) % total
  if (parte === 0) return naFila(lugar)
  // As outras esperam a da frente abrir caminho.
  return lugar === 0 ? naVolta(parte, total) : naFila(lugar - suave((parte - 0.15) / 0.8))
}

/** Diz se quem olha vê as costas da carta. */
export function mostraVerso({ x, z, giro }) {
  const angulo = (giro * Math.PI) / 180
  const naTela = (lado) => {
    const px = RECUO + 0.5 + x + lado * Math.cos(angulo) - OLHO
    return px / (PERSPECTIVA - (z - lado * Math.sin(angulo)))
  }
  return naTela(0.5) < naTela(-0.5)
}

// Mola sem balanço. Quanto maior, mais rápida; em 5,5, a troca leva pouco mais de 1 s.
const FORCA = 5.5

/** Leva o deck de onde estiver até `alvo`, com a velocidade que ele já tinha. */
export function andar({ posicao, velocidade }, alvo, segundos) {
  const distancia = posicao - alvo
  const impulso = velocidade + FORCA * distancia
  const queda = Math.exp(-FORCA * segundos)
  const nova = (distancia + impulso * segundos) * queda
  const novaVelocidade = (velocidade - FORCA * impulso * segundos) * queda
  const parou = Math.abs(nova) < 0.002 && Math.abs(novaVelocidade) < 0.02
  return parou
    ? { posicao: alvo, velocidade: 0 }
    : { posicao: alvo + nova, velocidade: novaVelocidade }
}
