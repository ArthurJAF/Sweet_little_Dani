/**
 * CARDÁPIO: este é o único arquivo a mudar para incluir, tirar ou editar doces.
 *
 * Cada doce tem:
 *   id          único e fixo. Não mude depois de publicar: o carrinho salvo usa ele.
 *   nome        como aparece no site e no pedido.
 *   categoria   um dos ids da lista `categorias`.
 *   descricao   uma frase, para o grid.
 *   detalhes    texto do card aberto.
 *   foto        nome do arquivo original, sem a extensão (depois rode `npm run fotos`).
 *   alt         o que se vê na foto, para quem usa leitor de tela.
 *   opcoes      uma ou mais. O preço é em centavos: 1250 = R$ 12,50.
 *   venda       false tira o botão de compra, e o doce continua aparecendo.
 *   avisoSemVenda  texto mostrado quando `venda` é false.
 *   exemplo     true mostra a marca "Exemplo". Apague a linha quando os dados forem reais.
 *
 * ATENÇÃO: todos os nomes, textos e preços abaixo são inventados.
 */

export const categorias = [
  { id: 'cookies', nome: 'Cookies' },
  { id: 'bolos', nome: 'Bolos' },
  { id: 'tortas', nome: 'Tortas' },
  { id: 'cupcakes', nome: 'Cupcakes' },
  { id: 'pascoa', nome: 'Páscoa' },
]

export const doces = [
  {
    id: 'cookie-classico',
    nome: 'Cookie clássico',
    categoria: 'cookies',
    descricao: 'Massa dourada com pedaços de chocolate.',
    detalhes: 'Casquinha crocante por fora e centro macio, com bastante chocolate.',
    foto: 'cookie-mordido',
    alt: 'Cookie dourado mordido, com chocolate derretido no meio e nozes ao redor',
    opcoes: [
      { id: 'unidade', nome: 'Unidade', preco: 1000 },
      { id: 'caixa-4', nome: 'Caixa com 4', preco: 3600 },
    ],
    venda: true,
    exemplo: true,
  },
  {
    id: 'cookie-nozes',
    nome: 'Cookie de nozes',
    categoria: 'cookies',
    descricao: 'Chocolate e nozes em massa macia.',
    detalhes: 'Massa amanteigada com gotas de chocolate e pedaços de nozes.',
    foto: 'cookie-nozes-chocolate',
    alt: 'Cookies partidos ao meio, com chocolate derretido e pedaços de nozes',
    opcoes: [
      { id: 'unidade', nome: 'Unidade', preco: 1200 },
      { id: 'caixa-4', nome: 'Caixa com 4', preco: 4400 },
    ],
    venda: true,
    exemplo: true,
  },
  {
    id: 'cookie-barra-chocolate',
    nome: 'Cookie com barra de chocolate',
    categoria: 'cookies',
    descricao: 'Cookie com barra de chocolate ao leite por cima.',
    detalhes: 'Massa com gotas de chocolate, finalizada com uma barra ao leite.',
    foto: 'cookie-hersheys',
    alt: 'Cookie visto de cima, coberto por uma barra de chocolate ao leite',
    opcoes: [{ id: 'unidade', nome: 'Unidade', preco: 1400 }],
    venda: true,
    exemplo: true,
  },
  {
    id: 'cookie-chocolate-caramelo',
    nome: 'Cookie de chocolate com caramelo',
    categoria: 'cookies',
    descricao: 'Massa de chocolate com recheio cremoso.',
    detalhes: 'Massa escura de chocolate com recheio de caramelo.',
    foto: 'cookie-chocolate-caramelo',
    alt: 'Cookie de chocolate aberto ao meio, com recheio cor de caramelo',
    opcoes: [{ id: 'unidade', nome: 'Unidade', preco: 1500 }],
    venda: true,
    exemplo: true,
  },
  {
    id: 'cookie-chocolate-branco',
    nome: 'Cookie de chocolate branco',
    categoria: 'cookies',
    descricao: 'Massa de chocolate com gotas brancas.',
    detalhes: 'Massa intensa de chocolate com pedaços de chocolate branco.',
    foto: 'cookie-chocolate-branco',
    alt: 'Cookie de chocolate partido ao meio, com pedaços de chocolate branco',
    opcoes: [{ id: 'unidade', nome: 'Unidade', preco: 1300 }],
    venda: true,
    exemplo: true,
  },
  {
    id: 'bolo-chocolate',
    nome: 'Bolo de chocolate',
    categoria: 'bolos',
    descricao: 'Camadas de bolo e creme de chocolate.',
    detalhes: 'Massa úmida de chocolate intercalada com creme de chocolate.',
    foto: 'bolo-chocolate',
    alt: 'Fatia de bolo de chocolate em camadas, com o bolo inteiro ao fundo',
    opcoes: [
      { id: 'pequeno', nome: 'Pequeno', preco: 9000 },
      { id: 'grande', nome: 'Grande', preco: 16000 },
    ],
    venda: true,
    exemplo: true,
  },
  {
    id: 'bolo-creme-crocante',
    nome: 'Bolo de creme com crocante',
    categoria: 'bolos',
    descricao: 'Bolo claro com creme e farofa crocante.',
    detalhes: 'Duas camadas de bolo claro com recheio e cobertura de creme.',
    foto: 'bolo-creme-castanha',
    alt: 'Bolo claro com recheio e cobertura de creme e farofa crocante por cima',
    opcoes: [
      { id: 'pequeno', nome: 'Pequeno', preco: 8500 },
      { id: 'grande', nome: 'Grande', preco: 15000 },
    ],
    venda: true,
    exemplo: true,
  },
  {
    id: 'torta-cookie',
    nome: 'Torta de cookie',
    categoria: 'tortas',
    descricao: 'Massa de cookie com recheio de chocolate.',
    detalhes: 'Cookie alto em formato de torta, com recheio cremoso de chocolate.',
    foto: 'torta-cookie-recheada',
    alt: 'Fatia de torta de cookie com recheio cremoso de chocolate',
    opcoes: [
      { id: 'fatia', nome: 'Fatia', preco: 1800 },
      { id: 'inteira', nome: 'Inteira', preco: 12000 },
    ],
    venda: true,
    exemplo: true,
  },
  {
    id: 'cheesecake-frutas-vermelhas',
    nome: 'Cheesecake de frutas vermelhas',
    categoria: 'tortas',
    descricao: 'Cheesecake com calda de frutas vermelhas.',
    detalhes: 'Base crocante, creme de queijo assado e calda de frutas vermelhas.',
    foto: 'cheesecake-frutas-vermelhas',
    alt: 'Fatia de cheesecake coberta com calda e frutas vermelhas',
    opcoes: [
      { id: 'fatia', nome: 'Fatia', preco: 2000 },
      { id: 'inteira', nome: 'Inteira', preco: 14000 },
    ],
    venda: true,
    exemplo: true,
  },
  {
    id: 'cupcake-morango',
    nome: 'Cupcake de morango',
    categoria: 'cupcakes',
    descricao: 'Bolinho claro com cobertura de morango.',
    detalhes: 'Massa fofinha com cobertura cremosa e geleia de morango.',
    foto: 'cupcake-morango',
    alt: 'Cupcake com cobertura branca e geleia de morango, ao lado de morangos',
    opcoes: [
      { id: 'unidade', nome: 'Unidade', preco: 1100 },
      { id: 'caixa-6', nome: 'Caixa com 6', preco: 6000 },
    ],
    venda: true,
    exemplo: true,
  },
  {
    id: 'ovo-cookie',
    nome: 'Ovo de Páscoa de cookie',
    categoria: 'pascoa',
    descricao: 'Casca de cookie com recheio de chocolate.',
    detalhes: 'Meio ovo de cookie com recheio cremoso de chocolate e farofa crocante.',
    foto: 'ovo-de-cookie-chocolate',
    alt: 'Meio ovo de cookie recheado com creme de chocolate e pedaços crocantes',
    opcoes: [{ id: 'unidade', nome: 'Unidade', preco: 7500 }],
    // Doce sazonal: troque para true quando a loja abrir as encomendas de Páscoa.
    venda: false,
    avisoSemVenda: 'Volta na Páscoa',
    exemplo: true,
  },
]
