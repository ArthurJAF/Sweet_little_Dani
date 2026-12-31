import '../estilos/deck.css'

import { useLayoutEffect, useRef } from 'react'

import { andar, mostraVerso, posicaoDaCarta, RECUO } from '../animacoes/voltaDoDeck.js'
import { buscarFoto } from '../dados/fotos.js'

// Menos que isto é um toque; mais que isto é um arraste para o lado.
const FOLGA_DO_TOQUE = 10
const ARRASTE_MINIMO = 30

function desenhar(palco, posicao) {
  const elementos = palco.children
  for (let i = 0; i < elementos.length; i++) {
    const lugar = posicaoDaCarta(i, posicao, elementos.length)
    const { x, z, giro } = lugar
    const desfoque = Math.max(0, -z / 0.5 - 1) * 0.6
    elementos[i].style.transform =
      `translateY(-50%) translate3d(calc(var(--carta) * ${x.toFixed(4)}), 0, ` +
      `calc(var(--carta) * ${z.toFixed(4)})) rotateY(${giro.toFixed(2)}deg)`
    elementos[i].style.filter = desfoque ? `blur(${desfoque.toFixed(1)}px)` : 'none'
    elementos[i].toggleAttribute('data-verso', mostraVerso(lugar))
  }
}

/**
 * Fotos em profundidade. A da frente, ao passar, sai pela esquerda, vira e volta
 * por trás das outras. O toque e o arraste são atalhos: os botões do Sobre fazem
 * o mesmo.
 *
 * `passo` cresce e diminui sem dar a volta, para o deck saber o sentido.
 */
export default function Deck({ cartas, passo, aoPassar }) {
  const palco = useRef(null)
  const inicio = useRef(null)
  const estado = useRef({ posicao: passo, velocidade: 0 })

  // Se a pessoa passar outra foto no meio do giro, ele segue de onde estava.
  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      estado.current = { posicao: passo, velocidade: 0 }
    }
    desenhar(palco.current, estado.current.posicao)
    if (estado.current.posicao === passo) return

    let anterior = performance.now()
    let quadro = requestAnimationFrame(function mover(agora) {
      // O limite evita um salto quando a aba volta a ficar visível.
      const segundos = Math.min(0.034, Math.max(0, agora - anterior) / 1000)
      anterior = agora
      estado.current = andar(estado.current, passo, segundos)
      desenhar(palco.current, estado.current.posicao)
      if (estado.current.posicao !== passo) quadro = requestAnimationFrame(mover)
    })
    return () => cancelAnimationFrame(quadro)
  }, [passo])

  const soltar = (evento) => {
    if (!inicio.current) return
    const dx = evento.clientX - inicio.current.x
    const dy = evento.clientY - inicio.current.y
    inicio.current = null

    const tocou = Math.hypot(dx, dy) < FOLGA_DO_TOQUE
    if (tocou || dx < -ARRASTE_MINIMO) aoPassar(1)
    else if (dx > ARRASTE_MINIMO) aoPassar(-1)
  }

  return (
    <div
      className="deck"
      onPointerDown={(evento) => {
        if (evento.button !== 0) return
        inicio.current = { x: evento.clientX, y: evento.clientY }
        evento.currentTarget.setPointerCapture(evento.pointerId)
      }}
      onPointerUp={soltar}
      // O navegador cancela quando o dedo está rolando a página.
      onPointerCancel={() => {
        inicio.current = null
      }}
    >
      <div className="deck-palco" ref={palco} style={{ '--recuo': RECUO }}>
        {cartas.map(({ foto, corte, alt, provisoria }, i) => (
          <figure key={foto} className="carta" aria-hidden={(i - passo) % cartas.length !== 0}>
            <img
              {...buscarFoto(foto)}
              sizes="(min-width: 768px) 19rem, 55vw"
              alt={alt}
              loading="lazy"
              draggable={false}
              style={{ objectPosition: corte }}
            />
            {provisoria ? <figcaption>Foto provisória</figcaption> : null}
          </figure>
        ))}
      </div>
    </div>
  )
}
