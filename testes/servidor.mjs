/**
 * Gera o site e o serve para os testes, em três versões:
 * com os dados de teste, com os de teste sem número de WhatsApp e com os reais.
 */
import { build, preview } from 'vite'

const versoes = [
  { modo: 'teste', porta: 5174 },
  { modo: 'production', porta: 5175 },
  { modo: 'teste-sem-numero', porta: 5176 },
]

const opcoes = ({ modo }) => ({
  mode: modo,
  logLevel: 'warn',
  build: { outDir: `dist-teste/${modo}` },
})

// Só abre os endereços quando todas as versões estão prontas. O Playwright espera
// pela de teste, que é a última a abrir.
for (const versao of versoes) await build(opcoes(versao))
for (const versao of versoes.toReversed()) {
  await preview({ ...opcoes(versao), preview: { port: versao.porta, strictPort: true } })
}
