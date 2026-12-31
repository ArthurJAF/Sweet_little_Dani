/**
 * Gera as fotos do site em WebP a partir dos originais, que nunca são alterados.
 *
 * Uso: npm run fotos
 *      npm run fotos -- "C:/outra/pasta"
 *
 * O nome do arquivo original vira o nome da foto no cardápio:
 * cookie-nozes.jpg -> foto: 'cookie-nozes'
 */
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises'
import { join, parse, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import sharp from 'sharp'

const raiz = fileURLToPath(new URL('..', import.meta.url))
const origem = process.argv[2] ? resolve(process.argv[2]) : join(raiz, '../material/originais')
const destino = join(raiz, 'src/assets/fotos')

const LARGURAS = [480, 960]
const QUALIDADE = 80

// Fotos que não vão para o site.
const IGNORAR = new Set(['foto-dani', 'logo-foto-adesivo', 'paezinhos-acucar'])

// Capturas do Instagram: tira os cantos escuros e, em algumas, a seta e as bolinhas.
const CANTOS = { esquerda: 6, topo: 6, direita: 5, base: 5 }
const SETA = { esquerda: 6, topo: 6, direita: 36, base: 26 }

// Corte e luz iguais aos da amostra aprovada da abertura.
const AJUSTES = {
  'bolo-chocolate': { corte: CANTOS, brilho: 1.03, saturacao: 1.03 },
  'bolo-creme-castanha': { corte: CANTOS, brilho: 1.03, saturacao: 1.02 },
  'cheesecake-frutas-vermelhas': { corte: SETA, brilho: 1.02 },
  'cookie-chocolate-branco': { corte: CANTOS, brilho: 1.12, saturacao: 1.05 },
  'cookie-chocolate-caramelo': { corte: SETA, brilho: 1.06, saturacao: 1.02 },
  'cookie-hersheys': { corte: CANTOS },
  'cookie-nozes-chocolate': { corte: CANTOS, brilho: 1.05 },
  'cupcake-morango': { corte: SETA },
  'foto-dani-alta': { nome: 'foto-dani' },
  'ovo-de-cookie-chocolate': { corte: SETA, brilho: 1.06, saturacao: 1.02 },
  'torta-cookie-recheada': { corte: SETA, brilho: 1.03, saturacao: 1.02 },
}

async function prepararFoto(arquivo) {
  const original = parse(arquivo).name
  const { nome = original, corte, brilho = 1, saturacao = 1 } = AJUSTES[original] ?? {}

  let foto = sharp(join(origem, arquivo)).autoOrient()
  if (corte) {
    const { width, height } = await foto.metadata()
    foto = foto.extract({
      left: corte.esquerda,
      top: corte.topo,
      width: width - corte.esquerda - corte.direita,
      height: height - corte.topo - corte.base,
    })
  }
  if (brilho !== 1 || saturacao !== 1) {
    foto = foto.modulate({ brightness: brilho, saturation: saturacao })
  }

  // Trabalha sobre o resultado do corte, para as medidas saírem certas.
  const pronta = await foto.png().toBuffer()
  const { width: larguraReal } = await sharp(pronta).metadata()

  // Nunca amplia: uma foto pequena gera um único arquivo, no tamanho dela.
  const larguras = [...new Set(LARGURAS.map((largura) => Math.min(largura, larguraReal)))]

  const versoes = []
  for (const largura of larguras) {
    const saida = await sharp(pronta)
      .resize({ width: largura })
      .webp({ quality: QUALIDADE })
      .toFile(join(destino, `${nome}-${largura}.webp`))
    versoes.push({ largura: saida.width, altura: saida.height })
  }
  return [nome, versoes]
}

const arquivos = (await readdir(origem))
  .filter((arquivo) => /\.(jpe?g|png|webp)$/i.test(arquivo))
  .filter((arquivo) => !IGNORAR.has(parse(arquivo).name))
  .sort()

if (arquivos.length === 0) {
  console.error(`Nenhuma foto encontrada em ${origem}`)
  process.exit(1)
}

// Recria a pasta, para não sobrar foto de um doce que saiu.
await rm(destino, { recursive: true, force: true })
await mkdir(destino, { recursive: true })

const medidas = Object.fromEntries(await Promise.all(arquivos.map(prepararFoto)))
await writeFile(join(destino, 'medidas.json'), `${JSON.stringify(medidas, null, 2)}\n`)

console.log(`${Object.keys(medidas).length} fotos prontas em src/assets/fotos`)
