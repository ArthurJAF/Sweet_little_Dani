import { defineConfig, devices } from '@playwright/test'

const comDadosDeTeste = 'http://localhost:5174'
const comDadosReais = 'http://localhost:5175'
const semNumero = 'http://localhost:5176'

// Estes testes rodam em versões próprias do site.
const versoesProprias = ['**/cardapio-real.spec.js', '**/sem-numero.spec.js']

// Usa o Edge já instalado no computador, sem baixar outro navegador.
const edge = { channel: 'msedge' }

export default defineConfig({
  testDir: './testes',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: { baseURL: comDadosDeTeste, locale: 'pt-BR', trace: 'retain-on-failure', actionTimeout: 5000 },
  projects: [
    {
      name: 'computador',
      testIgnore: versoesProprias,
      use: { ...devices['Desktop Edge'], ...edge },
    },
    {
      name: 'celular',
      testIgnore: versoesProprias,
      use: { ...devices['Pixel 7'], ...edge },
    },
    {
      name: 'cardapio-real',
      testMatch: '**/cardapio-real.spec.js',
      use: { ...devices['Desktop Edge'], ...edge, baseURL: comDadosReais },
    },
    {
      name: 'sem-numero',
      testMatch: '**/sem-numero.spec.js',
      use: { ...devices['Pixel 7'], ...edge, baseURL: semNumero },
    },
  ],
  // Testa o site gerado, como será publicado, mesmo com o `npm run dev` aberto.
  webServer: {
    command: 'node testes/servidor.mjs',
    url: comDadosDeTeste,
    reuseExistingServer: false,
  },
})
