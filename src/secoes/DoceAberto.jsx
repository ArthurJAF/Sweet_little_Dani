import '../estilos/doce-aberto.css'

import { useState } from 'react'

import { useCarrinho } from '../carrinho/CarrinhoContexto.jsx'
import Quantidade from '../carrinho/Quantidade.jsx'
import { quantidadeNoCarrinho } from '../carrinho/reducer.js'
import { buscarFoto } from '../dados/fotos.js'
import { formatarPreco } from '../dados/preco.js'
import Janela from './Janela.jsx'
import PrecoDoDoce from './PrecoDoDoce.jsx'

export default function DoceAberto({ doce, origem, aoFechar }) {
  return (
    <Janela
      className="doce-aberto"
      tituloId="titulo-doce-aberto"
      origem={origem}
      aoFechar={aoFechar}
    >
      <img
        {...buscarFoto(doce.foto)}
        sizes="(min-width: 640px) 24rem, 94vw"
        alt={doce.alt}
        className="doce-aberto-foto"
        // Já baixada pelo grid: aparece junto com a janela, sem piscar.
        decoding="sync"
        data-foto-que-cresce
      />
      <div className="doce-aberto-texto">
        <h3 id="titulo-doce-aberto">{doce.nome}</h3>
        {doce.exemplo ? <p className="marca-exemplo">Exemplo</p> : null}
        <p>{doce.detalhes}</p>
        {doce.venda ? (
          <Compra doce={doce} />
        ) : (
          <>
            <PrecoDoDoce opcoes={doce.opcoes} />
            <p className="aviso-sem-venda">{doce.avisoSemVenda}</p>
          </>
        )}
      </div>
    </Janela>
  )
}

function Compra({ doce }) {
  const { itens, enviar } = useCarrinho()
  const [opcaoId, setOpcaoId] = useState(doce.opcoes[0].id)
  const [quantidade, setQuantidade] = useState(1)
  const [adicionou, setAdicionou] = useState(false)

  const opcao = doce.opcoes.find(({ id }) => id === opcaoId)
  const temEscolha = doce.opcoes.length > 1
  const noCarrinho = quantidadeNoCarrinho(itens, { doceId: doce.id, opcaoId })

  const trocarOpcao = (id) => {
    setOpcaoId(id)
    setAdicionou(false)
  }

  const adicionar = (evento) => {
    evento.preventDefault()
    enviar({ tipo: 'adicionar', doceId: doce.id, opcaoId, quantidade })
    setAdicionou(true)
  }

  return (
    <form onSubmit={adicionar}>
      {temEscolha ? (
        <fieldset className="opcoes">
          <legend>Escolha a opção</legend>
          {doce.opcoes.map(({ id, nome }) => (
            <label key={id}>
              <input
                type="radio"
                name="opcao"
                value={id}
                checked={id === opcaoId}
                onChange={() => trocarOpcao(id)}
              />
              {nome}
            </label>
          ))}
        </fieldset>
      ) : null}
      <div className="compra-rodape">
        <div className="compra-acoes">
          <p className="preco">{formatarPreco(opcao.preco)}</p>
          <Quantidade valor={quantidade} aoMudar={setQuantidade} />
          <button type="submit" className="botao-principal">
            Adicionar ao carrinho
          </button>
        </div>
        <p className="compra-aviso" role="status">
          {adicionou
            ? `Adicionado. No carrinho: ${noCarrinho}x ${doce.nome}${temEscolha ? ` (${opcao.nome})` : ''}.`
            : null}
        </p>
      </div>
    </form>
  )
}
