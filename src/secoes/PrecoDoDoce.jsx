import { formatarPreco } from '../dados/preco.js'

/** Com várias opções, mostra "a partir de" e o menor preço. */
export default function PrecoDoDoce({ opcoes }) {
  const menorPreco = Math.min(...opcoes.map((opcao) => opcao.preco))

  return (
    <p className="preco">
      {opcoes.length > 1 ? <span className="preco-prefixo">a partir de </span> : null}
      {formatarPreco(menorPreco)}
    </p>
  )
}
