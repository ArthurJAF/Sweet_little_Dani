import '../estilos/sobre.css'

import { useState } from 'react'

import { cartas } from '../dados/sobre.js'
import Deck from './Deck.jsx'

export default function Sobre() {
  // Conta sem dar a volta: depois da última foto, continua subindo.
  const [passo, setPasso] = useState(0)
  const passar = (quantas) => setPasso((atual) => atual + quantas)
  const frente = ((passo % cartas.length) + cartas.length) % cartas.length

  return (
    <section id="sobre" className="sobre" aria-labelledby="titulo-sobre">
      <div className="container sobre-conteudo">
        <Deck cartas={cartas} passo={passo} aoPassar={passar} />
        <div className="sobre-texto">
          <h2 id="titulo-sobre">Sobre a Dani</h2>
          <div className="sobre-frases">
            <p role="status">
              {/* A chave refaz a frase, e com ela a animação de entrada. */}
              <span key={passo}>{cartas[frente].frase}</span>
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

function Seta({ d }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}
