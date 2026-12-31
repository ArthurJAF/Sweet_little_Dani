import { doces } from '#cardapio'

const docesPorId = new Map(doces.map((doce) => [doce.id, doce]))

export const buscarDoce = (doceId) => docesPorId.get(doceId)

/** Junta cada item do carrinho com o nome, a foto e o preço atuais do cardápio. */
export function montarLinhas(itens) {
  return itens.map(({ doceId, opcaoId, quantidade }) => {
    const doce = buscarDoce(doceId)
    const opcao = doce.opcoes.find(({ id }) => id === opcaoId)
    return { doce, opcao, quantidade, subtotal: opcao.preco * quantidade }
  })
}

export function somarLinhas(linhas) {
  return linhas.reduce((soma, linha) => soma + linha.subtotal, 0)
}
