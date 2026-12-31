/**
 * Cartas do deck do Sobre, na ordem em que aparecem. O deck se ajusta à quantidade.
 *
 * - foto: nome do arquivo em material/originais, preparado com "npm run fotos"
 * - corte: parte da foto que fica à vista, quando o centro não serve
 * - provisoria: mostra um aviso na foto. Não publicar enquanto houver alguma.
 *
 * As frases são propostas: precisam da aprovação da Dani antes de publicar.
 */
export const cartas = [
  {
    foto: 'foto-dani',
    corte: '62% 50%',
    alt: 'Dani sorrindo, com o rosto apoiado na mão, sentada à mesa com um doce',
    frase: 'Dani Jardim é engenheira, confeiteira e gosta de se divertir na cozinha.',
  },
  {
    foto: 'cookie-nozes-chocolate',
    alt: 'Cookies com nozes e chocolate partidos ao meio',
    frase: 'É apaixonada por cookies e pela confeitaria americana.',
    provisoria: true,
  },
  {
    foto: 'torta-cookie-recheada',
    alt: 'Fatia de torta de cookie com recheio de chocolate',
    frase: 'Quando viaja, aproveita para provar os doces de cada lugar.',
    provisoria: true,
  },
  {
    foto: 'bolo-chocolate',
    corte: '50% 88%',
    alt: 'Fatia de bolo de chocolate em camadas',
    frase: 'Cada doce é feito depois que você pede.',
    provisoria: true,
  },
  {
    foto: 'cookie-chocolate-caramelo',
    alt: 'Cookie de chocolate com recheio cremoso',
    frase: 'Escolha os seus, envie pelo WhatsApp e combine a data direto com ela.',
    provisoria: true,
  },
]
