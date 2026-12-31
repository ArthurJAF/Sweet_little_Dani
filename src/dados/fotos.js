import medidas from '../assets/fotos/medidas.json'

const enderecos = import.meta.glob('../assets/fotos/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

/**
 * Devolve os atributos de imagem de uma foto, com as medidas reais para a
 * página não pular enquanto ela carrega.
 */
export function buscarFoto(nome) {
  const versoes = medidas[nome]
  if (!versoes) {
    throw new Error(`Foto "${nome}" não encontrada. Confira o nome e rode "npm run fotos".`)
  }

  const comEndereco = versoes.map((versao) => ({
    ...versao,
    url: enderecos[`../assets/fotos/${nome}-${versao.largura}.webp`],
  }))
  const maior = comEndereco.at(-1)

  return {
    src: maior.url,
    srcSet: comEndereco.map(({ url, largura }) => `${url} ${largura}w`).join(', '),
    width: maior.largura,
    height: maior.altura,
  }
}
