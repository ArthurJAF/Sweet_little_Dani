import { buscarDoce } from './linhas.js'

// Se o formato dos itens mudar, troque a versão.
const CHAVE = 'sweet-little-dani:carrinho:v1'

const itemValido = (item) =>
  typeof item?.doceId === 'string' &&
  typeof item.opcaoId === 'string' &&
  Number.isSafeInteger(item.quantidade) &&
  item.quantidade >= 1

function estaAVenda({ doceId, opcaoId }) {
  const doce = buscarDoce(doceId)
  return Boolean(doce?.venda && doce.opcoes.some(({ id }) => id === opcaoId))
}

function lerSalvos() {
  try {
    const salvos = JSON.parse(localStorage.getItem(CHAVE))
    return Array.isArray(salvos) ? salvos.filter(itemValido) : []
  } catch {
    // Dados corrompidos ou navegador que bloqueia o armazenamento.
    return []
  }
}

/** Separa o que ainda pode ser pedido do que saiu do cardápio ou não está à venda. */
export function lerCarrinho() {
  const salvos = lerSalvos()
  return {
    itens: salvos.filter(estaAVenda),
    removidos: salvos.filter((item) => !estaAVenda(item)),
  }
}

/** Grava só itens e quantidades. Nome, observação e recebimento nunca vêm para cá. */
export function gravarCarrinho(itens) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(itens))
  } catch {
    // Sem armazenamento, o carrinho funciona até a página ser fechada.
  }
}
