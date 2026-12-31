import { useEffect, useImperativeHandle, useRef, useState } from 'react'

/**
 * Cookie que se parte e mostra um contato em cada metade.
 *
 * - contatos: dois, com nome, icone e link. Sem link, vira um botão que chama aoClicarSemLink.
 * - liberado: deixa clicar nos contatos.
 * - ref: abrir() e assarOutro(). Sem o jogo, não fazem nada: quem decide é a seção.
 */
export default function PuxaRecheio({ ref, contatos, aberto, liberado, aoAbrir, aoFalhar }) {
  const area = useRef(null)
  const jogo = useRef(null)
  const [pronto, setPronto] = useState(false)
  // O efeito abaixo roda uma vez só, mas precisa dos valores de agora.
  const atual = useRef(null)
  useEffect(() => {
    atual.current = { aberto, aoAbrir, aoFalhar }
  })

  useImperativeHandle(ref, () => ({
    abrir: () => jogo.current?.abrir(),
    assarOutro: () => jogo.current?.assarOutro(),
    carregado: () => jogo.current !== null,
  }))

  // Baixado depois da página, para não atrasar a abertura.
  useEffect(() => {
    let montado = true
    import('../animacoes/recheio.js')
      .then(({ default: criarPuxaRecheio }) => {
        if (!montado) return
        jogo.current = criarPuxaRecheio({
          area: area.current,
          fios: area.current.querySelector('.fios'),
          metades: [...area.current.querySelectorAll('.metade')],
          aberto: atual.current.aberto,
          aoAbrir: () => atual.current.aoAbrir(),
        })
        setPronto(true)
      })
      .catch(() => {
        if (montado) atual.current.aoFalhar()
      })
    return () => {
      montado = false
      jogo.current?.destruir()
      jogo.current = null
    }
  }, [])

  return (
    <div
      ref={area}
      className={pronto ? 'recheio recheio-jogo' : 'recheio'}
      data-aberto={aberto || undefined}
    >
      {contatos.map((contato) => (
        <Metade key={contato.nome} {...contato} liberado={liberado} />
      ))}
      <canvas className="fios" aria-hidden="true" />
    </div>
  )
}

export function Metade({ nome, icone, link, aoClicarSemLink, liberado, simples = false }) {
  const Elemento = link ? 'a' : 'button'
  const atributos = link
    ? { href: link, target: '_blank', rel: 'noopener noreferrer', draggable: false }
    : { type: 'button', onClick: aoClicarSemLink }

  return (
    <Elemento {...atributos} className="metade" inert={!liberado}>
      {simples ? null : <canvas aria-hidden="true" />}
      <span className="glace">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {icone}
        </svg>
        {nome}
      </span>
    </Elemento>
  )
}
