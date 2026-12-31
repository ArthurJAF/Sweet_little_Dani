import '../estilos/carrinho.css'

import { useEffect, useRef, useState } from 'react'

import { loja } from '#loja'

import { useCarrinho } from '../carrinho/CarrinhoContexto.jsx'
import { montarLinhas, somarLinhas } from '../carrinho/linhas.js'
import Quantidade from '../carrinho/Quantidade.jsx'
import { buscarFoto } from '../dados/fotos.js'
import { formatarPreco } from '../dados/preco.js'
import { linkDoWhatsapp, montarMensagem, RECEBIMENTOS, validarPedido } from '../pedido/pedido.js'
import Janela from './Janela.jsx'

const clienteVazio = { nome: '', recebimento: '', endereco: '', observacao: '' }

export default function JanelaDoCarrinho({ aberta, aoFechar }) {
  // Fica aqui, e não na janela, para fechar e abrir o carrinho não apagar o que
  // foi digitado. Recarregar a página apaga.
  const [cliente, setCliente] = useState(clienteVazio)

  return aberta ? (
    <Janela className="carrinho" tituloId="titulo-carrinho" aoFechar={aoFechar}>
      <Carrinho cliente={cliente} aoMudarCliente={setCliente} />
    </Janela>
  ) : null
}

function Carrinho({ cliente, aoMudarCliente }) {
  const { itens, enviar } = useCarrinho()
  const titulo = useRef(null)
  const linhas = montarLinhas(itens)

  // O botão clicado some com o item; sem isto, o teclado perderia o lugar.
  const tirar = (acao) => {
    enviar(acao)
    titulo.current.focus()
  }

  return (
    <div className="carrinho-corpo">
      <h2 id="titulo-carrinho" ref={titulo} tabIndex={-1}>
        Seu carrinho
      </h2>
      {linhas.length === 0 ? (
        <>
          <p>Seu carrinho está vazio. Escolha um doce para começar o pedido.</p>
          <a
            href="#produtos"
            className="botao-principal"
            onClick={(evento) => evento.currentTarget.closest('dialog').close()}
          >
            Ver os doces
          </a>
        </>
      ) : (
        <>
          <ul className="carrinho-linhas">
            {linhas.map((linha) => (
              <Linha
                key={`${linha.doce.id}/${linha.opcao.id}`}
                linha={linha}
                aoMudarQuantidade={(quantidade) =>
                  enviar({ tipo: 'mudarQuantidade', ...idsDa(linha), quantidade })
                }
                aoRemover={() => tirar({ tipo: 'remover', ...idsDa(linha) })}
              />
            ))}
          </ul>
          <button type="button" className="botao-discreto" onClick={() => tirar({ tipo: 'esvaziar' })}>
            Esvaziar carrinho
          </button>
          <Pedido linhas={linhas} cliente={cliente} aoMudarCliente={aoMudarCliente} />
        </>
      )}
    </div>
  )
}

const idsDa = ({ doce, opcao }) => ({ doceId: doce.id, opcaoId: opcao.id })

function Linha({ linha, aoMudarQuantidade, aoRemover }) {
  const { doce, opcao, quantidade, subtotal } = linha
  const descricao = `${doce.nome} (${opcao.nome})`

  return (
    <li>
      <img {...buscarFoto(doce.foto)} sizes="4rem" alt="" />
      <div className="linha-texto">
        <h3>{doce.nome}</h3>
        <p>
          {opcao.nome}, {formatarPreco(opcao.preco)}
        </p>
      </div>
      <p className="linha-subtotal">{formatarPreco(subtotal)}</p>
      <div className="linha-acoes">
        <Quantidade valor={quantidade} aoMudar={aoMudarQuantidade} de={descricao} />
        <button
          type="button"
          className="botao-discreto"
          aria-label={`Remover ${descricao}`}
          onClick={aoRemover}
        >
          Remover
        </button>
      </div>
    </li>
  )
}

function Pedido({ linhas, cliente, aoMudarCliente }) {
  const [tentou, setTentou] = useState(false)
  const [mensagemEnviada, setMensagemEnviada] = useState(null)
  const formulario = useRef(null)

  const total = somarLinhas(linhas)
  const erros = validarPedido(cliente)
  const completo = Object.keys(erros).length === 0
  const mensagem = completo ? montarMensagem({ linhas, total, ...cliente }) : null
  const link = completo ? linkDoWhatsapp(loja.whatsapp, mensagem) : null
  const errosVisiveis = tentou ? erros : {}
  // Se o pedido mudar depois do envio, o aviso some: ele falava do pedido antigo.
  const jaEnviou = mensagem !== null && mensagem === mensagemEnviada

  const mudar = (evento) => {
    aoMudarCliente({ ...cliente, [evento.target.name]: evento.target.value })
  }

  const comprar = (evento) => {
    evento.preventDefault()
    setTentou(true)
    if (!completo) {
      const [primeiro] = Object.keys(erros)
      formulario.current.querySelector(`[name="${primeiro}"]`).focus()
      return
    }
    if (link) window.open(link, '_blank', 'noopener,noreferrer')
    // O carrinho continua cheio: o site não sabe se a mensagem foi mesmo enviada.
    setMensagemEnviada(mensagem)
  }

  return (
    <>
      <form id="pedido" ref={formulario} className="pedido" onSubmit={comprar} noValidate>
        <p className="pedido-encomenda">
          Os doces são feitos por encomenda. A data é combinada pelo WhatsApp.
        </p>

        <div className="campo">
          <label htmlFor="pedido-nome">Seu nome</label>
          <input
            id="pedido-nome"
            name="nome"
            autoComplete="name"
            required
            value={cliente.nome}
            onChange={mudar}
            aria-invalid={Boolean(errosVisiveis.nome)}
            aria-describedby={errosVisiveis.nome ? 'erro-nome' : undefined}
          />
          <Erro id="erro-nome" texto={errosVisiveis.nome} />
        </div>

        <fieldset
          className="opcoes"
          aria-describedby={errosVisiveis.recebimento ? 'erro-recebimento' : undefined}
        >
          <legend>Como quer receber?</legend>
          {RECEBIMENTOS.map(({ id, nome }) => (
            <label key={id}>
              <input
                type="radio"
                name="recebimento"
                value={id}
                required
                checked={cliente.recebimento === id}
                onChange={mudar}
              />
              {nome}
            </label>
          ))}
          <Erro id="erro-recebimento" texto={errosVisiveis.recebimento} />
        </fieldset>

        {cliente.recebimento === 'entrega' ? (
          <div className="campo">
            <label htmlFor="pedido-endereco">Endereço de entrega</label>
            <p id="dica-endereco" className="dica">
              Rua, número, complemento, bairro e cidade
            </p>
            <textarea
              id="pedido-endereco"
              name="endereco"
              rows={2}
              autoComplete="street-address"
              required
              value={cliente.endereco}
              onChange={mudar}
              aria-invalid={Boolean(errosVisiveis.endereco)}
              aria-describedby={errosVisiveis.endereco ? 'dica-endereco erro-endereco' : 'dica-endereco'}
            />
            <Erro id="erro-endereco" texto={errosVisiveis.endereco} />
          </div>
        ) : null}

        <div className="campo">
          <label htmlFor="pedido-observacao">Observação (opcional)</label>
          <textarea
            id="pedido-observacao"
            name="observacao"
            rows={2}
            value={cliente.observacao}
            onChange={mudar}
          />
        </div>
      </form>

      {/* Fora do formulário, para ficar à vista desde o começo da lista. */}
      <div className="pedido-rodape">
        <p className="pedido-total" role="status">
          Total estimado: <strong>{formatarPreco(total)}</strong>
        </p>
        {cliente.recebimento === 'retirada' ? null : (
          <p className="pedido-taxa">A taxa de entrega não está incluída.</p>
        )}
        <button type="submit" form="pedido" className="botao-principal">
          Comprar pelo WhatsApp
        </button>
        <div role="status">{jaEnviou ? <Resultado link={link} /> : null}</div>
      </div>
    </>
  )
}

function Erro({ id, texto }) {
  return texto ? (
    <p id={id} className="erro">
      {texto}
    </p>
  ) : null
}

function Resultado({ link }) {
  const aviso = useRef(null)

  // Em telas baixas, o aviso nasce abaixo da parte visível.
  useEffect(() => {
    aviso.current.scrollIntoView({ block: 'nearest' })
  }, [])

  return link ? (
    <p ref={aviso} className="pedido-resultado">
      Agora é só enviar a mensagem no WhatsApp. Se ele não abriu,{' '}
      <a href={link} target="_blank" rel="noopener noreferrer">
        abra por aqui
      </a>
      .
    </p>
  ) : (
    <p ref={aviso} className="pedido-resultado">
      O pedido pelo WhatsApp ainda não está disponível. Fale com a loja pelo{' '}
      <a href={loja.instagram} target="_blank" rel="noopener noreferrer">
        Instagram
      </a>
      .
    </p>
  )
}
