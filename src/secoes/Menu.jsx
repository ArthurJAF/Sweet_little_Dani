import '../estilos/menu.css'

import { lazy, Suspense, useEffect, useRef, useState } from 'react'

import { useCarrinho } from '../carrinho/CarrinhoContexto.jsx'
import { quantidadeTotal } from '../carrinho/reducer.js'
import { buscarFoto } from '../dados/fotos.js'
import JanelaDoCarrinho from './JanelaDoCarrinho.jsx'
import { useSecaoAtual } from './useSecaoAtual.js'

// Baixada depois da página. Se o arquivo falhar, o menu segue sem animação.
const SubidaDoMenu = lazy(() =>
  import('../animacoes/SubidaDoMenu.jsx').catch(() => ({ default: () => null })),
)

const links = [
  { destino: '#sobre', texto: 'Sobre' },
  { destino: '#produtos', texto: 'Produtos' },
  { destino: '#contato', texto: 'Contato' },
]
const destinos = links.map(({ destino }) => destino)

export default function Menu() {
  const menu = useRef(null)
  const { itens } = useCarrinho()
  const [carrinhoAberto, setCarrinhoAberto] = useState(false)
  const [noTopo, setNoTopo] = useState(false)
  const secaoAtual = useSecaoAtual(destinos)
  const quantidade = quantidadeTotal(itens)

  // Sem a animação, a logo do menu só aparece quando a da abertura sai da tela.
  useEffect(() => {
    const observador = new IntersectionObserver(
      ([abertura]) => setNoTopo(!abertura.isIntersecting),
      { rootMargin: '-1px 0px 0px' },
    )
    observador.observe(menu.current.previousElementSibling)
    return () => observador.disconnect()
  }, [])

  return (
    <>
      <nav
        ref={menu}
        className="menu"
        aria-label="Seções da página"
        data-no-topo={noTopo ? '' : undefined}
      >
        <div className="container menu-faixa">
          <a href="#inicio" className="menu-logo" aria-label="Sweet Little Dani, voltar ao início">
            <img {...buscarFoto('logo')} sizes="(min-width: 768px) 36vw, 66vw" alt="" />
          </a>
          <ul className="menu-links">
            {links.map(({ destino, texto }) => (
              <li key={destino}>
                <a href={destino} aria-current={destino === secaoAtual ? 'location' : undefined}>
                  {texto}
                </a>
              </li>
            ))}
            <li>
              <button
                type="button"
                className="menu-carrinho"
                aria-haspopup="dialog"
                aria-label={`Carrinho, ${quantidade} ${quantidade === 1 ? 'item' : 'itens'}`}
                onClick={() => setCarrinhoAberto(true)}
              >
                <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
                  <path d="M5 8h14l-1.2 12H6.2zM9 10V7a3 3 0 0 1 6 0v3" />
                </svg>
                <span className="menu-quantidade">{quantidade}</span>
              </button>
            </li>
          </ul>
        </div>
      </nav>
      <Suspense fallback={null}>
        <SubidaDoMenu menu={menu} />
      </Suspense>
      <JanelaDoCarrinho aberta={carrinhoAberto} aoFechar={() => setCarrinhoAberto(false)} />
    </>
  )
}
