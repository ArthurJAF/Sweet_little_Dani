import '../estilos/abertura.css'

import { buscarFoto } from '../dados/fotos.js'

// A ordem acompanha a leitura; a posição de cada foto no grid está no CSS.
const fotos = [
  { posicao: 'a', foto: 'cupcake-morango', alt: 'Cupcake com cobertura e morango' },
  { posicao: 'b', foto: 'cookie-nozes-chocolate', alt: 'Cookies com nozes e chocolate partidos ao meio' },
  { posicao: 'c', foto: 'torta-cookie-recheada', alt: 'Fatia de torta de cookie com recheio de chocolate' },
  { posicao: 'd', foto: 'ovo-de-cookie-chocolate', alt: 'Ovo de cookie recheado com chocolate' },
  { posicao: 'e', foto: 'bolo-creme-castanha', alt: 'Bolo com creme e farofa crocante' },
  { posicao: 'f', foto: 'cheesecake-frutas-vermelhas', alt: 'Fatia de cheesecake com frutas vermelhas' },
  { posicao: 'g', foto: 'cookie-chocolate-caramelo', alt: 'Cookie de chocolate com recheio cremoso' },
  { posicao: 'h', foto: 'cookie-chocolate-branco', alt: 'Cookie de chocolate com chocolate branco' },
  { posicao: 'i', foto: 'bolo-chocolate', alt: 'Fatia de bolo de chocolate em camadas', larga: true },
  { posicao: 'j', foto: 'cookie-hersheys', alt: 'Cookie com barra de chocolate por cima' },
  { posicao: 'k', foto: 'cookie-mordido', alt: 'Cookie com chocolate e nozes, mordido' },
]

export default function Abertura() {
  return (
    <header id="inicio" className="abertura">
      {fotos.map(({ posicao, foto, alt, larga }) => (
        <img
          key={foto}
          {...buscarFoto(foto)}
          sizes={larga ? '(min-width: 768px) 34vw, 67vw' : '(min-width: 768px) 17vw, 34vw'}
          alt={alt}
          className={`abertura-foto abertura-foto-${posicao}`}
        />
      ))}
      <h1 className="abertura-logo">
        <img
          {...buscarFoto('logo')}
          sizes="(min-width: 768px) 36vw, 66vw"
          alt="Sweet Little Dani Bakery"
          fetchPriority="high"
        />
      </h1>
    </header>
  )
}
