import '../estilos/janela.css'

import { useLayoutEffect, useRef } from 'react'

import { criarCrescimento } from '../animacoes/crescimento.js'

/**
 * Janela sobre a página. O <dialog> do navegador já cuida do Esc, prende o foco
 * e o devolve a quem abriu quando fecha.
 *
 * Com `origem`, a janela cresce a partir dessa foto e volta para ela. A foto
 * correspondente dentro da janela leva o atributo `data-foto-que-cresce`.
 */
export default function Janela({ className, tituloId, origem, aoFechar, children }) {
  const janela = useRef(null)
  const crescimento = useRef(null)
  const fechando = useRef(false)
  const cliqueComecouFora = useRef(false)

  useLayoutEffect(() => {
    janela.current.showModal()
    if (!origem) return undefined

    const atual = criarCrescimento(janela.current, origem)
    crescimento.current = atual
    atual.abrir()
    return atual.limpar
  }, [origem])

  const fechar = async () => {
    if (fechando.current) return
    fechando.current = true
    janela.current.dataset.fechando = ''
    try {
      await crescimento.current?.fechar()
    } finally {
      // Só fecha de verdade no fim, porque é o que devolve o foco ao card.
      janela.current?.close()
    }
  }
  // O conteúdo cobre o dialog inteiro: clicar no próprio dialog é clicar fora.
  const foiFora = (evento) => evento.target === janela.current

  return (
    <dialog
      ref={janela}
      className={`janela ${className}`}
      aria-labelledby={tituloId}
      onClose={aoFechar}
      // Esc: troca o fechamento imediato do navegador pelo animado.
      onCancel={(evento) => {
        evento.preventDefault()
        fechar()
      }}
      // Selecionar um texto e soltar o mouse fora não deve fechar a janela.
      onPointerDown={(evento) => {
        cliqueComecouFora.current = foiFora(evento)
      }}
      onClick={(evento) => {
        if (cliqueComecouFora.current && foiFora(evento)) fechar()
      }}
    >
      <div className="janela-conteudo">
        <button type="button" className="janela-fechar" aria-label="Fechar" onClick={fechar}>
          <span aria-hidden="true">×</span>
        </button>
        {children}
      </div>
    </dialog>
  )
}
