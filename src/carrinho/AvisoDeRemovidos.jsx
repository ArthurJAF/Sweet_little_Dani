import { useState } from 'react'

import { useCarrinho } from './CarrinhoContexto.jsx'
import { buscarDoce } from './linhas.js'

/** Avisa quando um doce salvo saiu do cardápio ou deixou de ser vendido. */
export default function AvisoDeRemovidos() {
  const { removidos } = useCarrinho()
  const [visivel, setVisivel] = useState(removidos.length > 0)

  if (!visivel) return null

  // Quem saiu do cardápio não tem mais nome para mostrar.
  const nomes = [...new Set(removidos.map((item) => buscarDoce(item.doceId)?.nome).filter(Boolean))]

  return (
    <div className="aviso-removidos" role="status">
      <p>
        Tiramos do seu carrinho o que não está mais à venda
        {nomes.length > 0 ? `: ${nomes.join(', ')}` : null}.
      </p>
      <button type="button" className="botao-discreto" onClick={() => setVisivel(false)}>
        Entendi
      </button>
    </div>
  )
}
