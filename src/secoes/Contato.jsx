import '../estilos/contato.css'

import { useEffect, useRef, useState } from 'react'

import { loja } from '#loja'

import { linkDoWhatsapp } from '../pedido/pedido.js'
import PuxaRecheio, { Metade } from './PuxaRecheio.jsx'

// A mesma puxada que abre o cookie não pode abrir um contato.
const ESPERA_ANTES_DE_LIBERAR = 450

const whatsapp = linkDoWhatsapp(loja.whatsapp)

const iconeDoWhatsapp = (
  <>
    <path d="M3 21l1.4-4.6A9 9 0 1 1 8 19.8z" />
    <path d="M8.5 8.2c0 4 3.3 7.3 7.3 7.3l.9-2-2.3-1.2-1 .9a5.6 5.6 0 0 1-2.6-2.6l.9-1-1.2-2.3z" />
  </>
)
const iconeDoInstagram = (
  <>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4.25" />
    <circle cx="17" cy="7" r="0.6" />
  </>
)

export default function Contato() {
  const jogo = useRef(null)
  const [aberto, setAberto] = useState(false)
  const [liberado, setLiberado] = useState(false)
  const [falhou, setFalhou] = useState(false)
  const [semWhatsapp, setSemWhatsapp] = useState(false)

  useEffect(() => {
    if (!aberto) return
    const espera = setTimeout(() => setLiberado(true), ESPERA_ANTES_DE_LIBERAR)
    return () => clearTimeout(espera)
  }, [aberto])

  const contatos = [
    {
      nome: 'WhatsApp',
      icone: iconeDoWhatsapp,
      link: whatsapp,
      aoClicarSemLink: () => setSemWhatsapp(true),
    },
    { nome: 'Instagram', icone: iconeDoInstagram, link: loja.instagram },
  ]

  const mostrar = () => {
    // Com o jogo, é ele que avisa quando o recheio arrebentar.
    if (jogo.current.carregado()) jogo.current.abrir()
    else setAberto(true)
  }

  const assarOutro = () => {
    setAberto(false)
    setLiberado(false)
    setSemWhatsapp(false)
    jogo.current.assarOutro()
  }

  let recado = 'Puxe o cookie até o recheio arrebentar, ou toque nele várias vezes.'
  if (falhou) recado = 'Escolha por onde falar com a loja.'
  else if (aberto) recado = 'Arrebentou! Escolha por onde falar com a loja.'
  if (semWhatsapp) recado = 'O WhatsApp da loja ainda não está disponível. Fale pelo Instagram.'

  return (
    <section id="contato" className="contato" aria-labelledby="titulo-contato">
      <div className="container">
        <div className="contato-texto">
          <h2 id="titulo-contato">Contato</h2>
          <p role="status">{recado}</p>
          {falhou ? null : (
            <button type="button" className="botao-principal" onClick={aberto ? assarOutro : mostrar}>
              {aberto ? 'Assar outro' : 'Mostrar contatos'}
            </button>
          )}
        </div>
        {falhou ? (
          <div className="recheio" data-aberto>
            {contatos.map((contato) => (
              <Metade key={contato.nome} {...contato} liberado simples />
            ))}
          </div>
        ) : (
          <PuxaRecheio
            ref={jogo}
            contatos={contatos}
            aberto={aberto}
            liberado={liberado}
            aoAbrir={() => setAberto(true)}
            aoFalhar={() => setFalhou(true)}
          />
        )}
      </div>
    </section>
  )
}
