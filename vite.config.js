import { fileURLToPath } from 'node:url'

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const caminho = (relativo) => fileURLToPath(new URL(relativo, import.meta.url))

const dadosReais = { '#cardapio': './src/dados/cardapio.js', '#loja': './src/dados/loja.js' }
const cardapioDeTeste = './testes/dados/cardapio.js'

// Os testes usam dados próprios, para mudanças de preço ou de número não os quebrarem.
const dadosPorModo = {
  teste: { '#cardapio': cardapioDeTeste, '#loja': './testes/dados/loja.js' },
  'teste-sem-numero': { '#cardapio': cardapioDeTeste, '#loja': './testes/dados/loja-sem-numero.js' },
}

export default defineConfig(({ mode }) => {
  const dados = dadosPorModo[mode] ?? dadosReais
  return {
    plugins: [react()],
    resolve: {
      alias: Object.fromEntries(
        Object.entries(dados).map(([apelido, arquivo]) => [apelido, caminho(arquivo)]),
      ),
    },
  }
})
