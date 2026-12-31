import '../estilos/produtos.css'

import { useRef, useState } from 'react'

import { categorias, doces } from '#cardapio'

import { buscarFoto } from '../dados/fotos.js'
import DoceAberto from './DoceAberto.jsx'
import PrecoDoDoce from './PrecoDoDoce.jsx'

const TODOS = 'todos'
const filtros = [{ id: TODOS, nome: 'Todos' }, ...categorias]

export default function Produtos() {
  const [filtro, setFiltro] = useState(TODOS)
  // { doce, origem, vez }: a origem é a foto do card, de onde a janela cresce, e a
  // vez separa uma abertura da outra.
  const [aberto, setAberto] = useState(null)

  const visiveis = filtro === TODOS ? doces : doces.filter((doce) => doce.categoria === filtro)

  return (
    <section id="produtos" className="produtos container" aria-labelledby="titulo-produtos">
      <h2 id="titulo-produtos">Produtos</h2>

      <div className="filtros" role="group" aria-label="Filtrar por categoria">
        {filtros.map(({ id, nome }) => (
          <button key={id} type="button" aria-pressed={filtro === id} onClick={() => setFiltro(id)}>
            {nome}
          </button>
        ))}
      </div>
      <p className="visually-hidden" role="status">
        {visiveis.length === 1 ? '1 doce' : `${visiveis.length} doces`}
      </p>

      <ul className="doces">
        {visiveis.map((doce) => (
          <Doce key={doce.id} doce={doce} aoAbrir={(origem) => setAberto((atual) => ({ doce, origem, vez: (atual?.vez ?? 0) + 1 }))} />
        ))}
      </ul>

      {aberto ? (
        <DoceAberto
          key={aberto.vez}
          doce={aberto.doce}
          origem={aberto.origem}
          // O aviso de que fechou chega um pouco depois; não pode fechar o próximo card.
          aoFechar={() => setAberto((atual) => (atual?.vez === aberto.vez ? null : atual))}
        />
      ) : null}
    </section>
  )
}

function Doce({ doce, aoAbrir }) {
  const foto = useRef(null)

  return (
    <li className="doce">
      <div className="doce-foto">
        <img
          ref={foto}
          {...buscarFoto(doce.foto)}
          sizes="(min-width: 1200px) 17rem, (min-width: 768px) 31vw, 46vw"
          alt={doce.alt}
          loading="lazy"
        />
        {doce.venda ? null : <p className="aviso-sem-venda">{doce.avisoSemVenda}</p>}
      </div>
      <h3>
        {/* A área de clique do botão cobre o card inteiro (ver produtos.css). */}
        <button type="button" aria-haspopup="dialog" onClick={() => aoAbrir(foto.current)}>
          {doce.nome}
        </button>
      </h3>
      {doce.exemplo ? <p className="marca-exemplo">Exemplo</p> : null}
      <p className="doce-descricao">{doce.descricao}</p>
      <PrecoDoDoce opcoes={doce.opcoes} />
    </li>
  )
}
