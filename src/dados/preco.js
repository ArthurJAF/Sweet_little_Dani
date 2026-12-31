const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

/** 1250 -> "R$ 12,50" */
export function formatarPreco(centavos) {
  return reais.format(centavos / 100)
}
