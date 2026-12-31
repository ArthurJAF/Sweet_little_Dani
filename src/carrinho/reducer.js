/**
 * O carrinho guarda só identificadores e quantidades:
 * [{ doceId, opcaoId, quantidade }]
 * Nome, foto e preço vêm sempre do cardápio.
 */
const mesmaOpcao = (a, b) => a.doceId === b.doceId && a.opcaoId === b.opcaoId

export function carrinhoReducer(itens, acao) {
  switch (acao.tipo) {
    case 'adicionar': {
      const { doceId, opcaoId, quantidade } = acao
      // A mesma opção soma; opções diferentes ficam em linhas separadas.
      return itens.some((item) => mesmaOpcao(item, acao))
        ? itens.map((item) =>
            mesmaOpcao(item, acao) ? { ...item, quantidade: item.quantidade + quantidade } : item,
          )
        : [...itens, { doceId, opcaoId, quantidade }]
    }
    case 'mudarQuantidade':
      return itens.map((item) =>
        mesmaOpcao(item, acao) ? { ...item, quantidade: acao.quantidade } : item,
      )
    case 'remover':
      return itens.filter((item) => !mesmaOpcao(item, acao))
    case 'esvaziar':
      return []
    default:
      throw new Error(`Ação desconhecida no carrinho: ${acao.tipo}`)
  }
}

export function quantidadeNoCarrinho(itens, opcao) {
  return itens.find((item) => mesmaOpcao(item, opcao))?.quantidade ?? 0
}

export function quantidadeTotal(itens) {
  return itens.reduce((soma, item) => soma + item.quantidade, 0)
}
