import '../estilos/sobre.css'

import { Fragment, useEffect, useRef, useState } from 'react'

import { cartas } from '../dados/sobre.js'
import Deck from './Deck.jsx'

export default function Sobre() {
  // Conta sem dar a volta: depois da última foto, continua subindo.
  const [passo, setPasso] = useState(0)
  const passar = (quantas) => setPasso((atual) => atual + quantas)
  const frases = useRef(null)
  const [aVista, setAVista] = useState(false)

  // A frase entra animada quando aparece, e de novo se a pessoa sair e voltar.
  useEffect(() => {
    const observador = new IntersectionObserver(
      ([{ intersectionRatio }]) => {
        if (intersectionRatio >= 0.6) setAVista(true)
        else if (intersectionRatio === 0) setAVista(false)
      },
      { threshold: [0, 0.6] },
    )
    observador.observe(frases.current)
    return () => observador.disconnect()
  }, [])

  const frente = ((passo % cartas.length) + cartas.length) % cartas.length

  return (
    <section id="sobre" className="sobre" aria-labelledby="titulo-sobre">
      <div className="container sobre-conteudo">
        <Deck cartas={cartas} passo={passo} aoPassar={passar} />
        <div className="sobre-texto">
          <h2 id="titulo-sobre">Sobre a Dani</h2>
          <div ref={frases} className="sobre-frases" data-a-vista={aVista ? '' : undefined}>
            <p role="status">
              {/* A chave refaz a frase, e com ela a animação de entrada. */}
              <FraseRevelada key={passo} frase={cartas[frente].frase} />
            </p>
            {/* Invisíveis: guardam o lugar da frase mais longa, para nada pular. */}
            {cartas.map(({ foto, frase }) => (
              <p key={foto} className="sobre-frase-reserva" aria-hidden="true">
                {frase}
              </p>
            ))}
          </div>
          {cartas.length > 1 ? (
            <div className="sobre-controles" role="group" aria-label="Passar as fotos">
              <button type="button" aria-label="Foto anterior" onClick={() => passar(-1)}>
                <Seta d="M15 5l-7 7 7 7" />
              </button>
              <button type="button" aria-label="Próxima foto" onClick={() => passar(1)}>
                <Seta d="M9 5l7 7-7 7" />
              </button>
              <span>
                {frente + 1} de {cartas.length}
              </span>
            </div>
          ) : null}
          <p className="sobre-loja">
            Na Sweet Little Dani, tudo é feito por encomenda: cookies, bolos, torta de cookie e ovo
            de Páscoa de cookie.
          </p>
        </div>
      </div>
    </section>
  )
}

/**
 * As palavras sobem uma depois da outra, por trás de uma linha que as esconde.
 * O leitor de tela recebe a frase inteira, e não palavra por palavra.
 */
function FraseRevelada({ frase }) {
  return (
    <>
      <span className="visually-hidden">{frase}</span>
      <span aria-hidden="true">
        {frase.split(' ').map((palavra, ordem) => (
          <Fragment key={ordem}>
            <span className="palavra">
              <span style={{ '--ordem': ordem }}>{palavra}</span>
            </span>{' '}
          </Fragment>
        ))}
      </span>
    </>
  )
}

function Seta({ d }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}
