import { formatarPreco } from '../dados/preco.js'

export const RECEBIMENTOS = [
  { id: 'retirada', nome: 'Retirada' },
  { id: 'entrega', nome: 'Entrega' },
]

/** Devolve um erro por campo obrigatório que falta. Objeto vazio: tudo certo. */
export function validarPedido({ nome, recebimento, endereco }) {
  const erros = {}
  if (!nome.trim()) erros.nome = 'Digite seu nome.'
  if (!recebimento) erros.recebimento = 'Escolha retirada ou entrega.'
  if (recebimento === 'entrega' && !endereco.trim()) erros.endereco = 'Digite o endereço de entrega.'
  return erros
}

// O formato de moeda usa um espaço especial, que não combina com texto digitado.
const precoEmTexto = (centavos) => formatarPreco(centavos).replace(/\s/g, ' ')

// Digitado em várias linhas ou não, o endereço ocupa uma só na mensagem.
const emUmaLinha = (texto) =>
  texto
    .split('\n')
    .map((linha) => linha.trim().replace(/,$/, ''))
    .filter(Boolean)
    .join(', ')

/** Texto do pedido, no modelo aprovado na spec. */
export function montarMensagem({ linhas, total, nome, recebimento, endereco, observacao }) {
  const forma = RECEBIMENTOS.find(({ id }) => id === recebimento)
  const itens = linhas.map(
    ({ doce, opcao, quantidade, subtotal }) =>
      `• ${quantidade}x ${doce.nome} (${opcao.nome}): ${precoEmTexto(subtotal)}`,
  )
  const paraEntregar = recebimento === 'entrega'
  const semEntrega = paraEntregar ? ' (sem a entrega)' : ''
  const recado = observacao.trim()

  return [
    'Olá! Quero fazer um pedido pelo site.',
    '',
    `Nome: ${nome.trim()}`,
    `Recebimento: ${forma.nome}`,
    ...(paraEntregar ? [`Endereço: ${emUmaLinha(endereco)}`] : []),
    '',
    'Itens:',
    ...itens,
    '',
    `Total estimado: ${precoEmTexto(total)}${semEntrega}`,
    ...(recado ? [`Observação: ${recado}`] : []),
    '',
    'Podemos combinar a data?',
  ].join('\n')
}

/**
 * Link da conversa, com ou sem mensagem pronta.
 * Devolve null quando a loja ainda não tem número configurado.
 */
export function linkDoWhatsapp(numero, mensagem) {
  const digitos = numero.replace(/\D/g, '')
  if (!digitos) return null
  const texto = mensagem ? `?text=${encodeURIComponent(mensagem)}` : ''
  return `https://wa.me/${digitos}${texto}`
}
