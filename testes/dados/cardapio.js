/** Cardápio dos testes. Os valores são fixos e não têm relação com a loja. */
export const categorias = [
  { id: 'cookies', nome: 'Cookies' },
  { id: 'pascoa', nome: 'Páscoa' },
]

export const doces = [
  {
    id: 'doce-real',
    nome: 'Doce com dados reais',
    categoria: 'cookies',
    descricao: 'Descrição do doce real.',
    detalhes: 'Detalhes do doce real.',
    foto: 'cookie-mordido',
    alt: 'Foto do doce real',
    opcoes: [
      { id: 'caixa', nome: 'Caixa', preco: 4400 },
      { id: 'unidade', nome: 'Unidade', preco: 1250 },
    ],
    venda: true,
  },
  {
    id: 'doce-exemplo',
    nome: 'Doce com dados fictícios',
    categoria: 'cookies',
    descricao: 'Descrição do doce fictício.',
    detalhes: 'Detalhes do doce fictício.',
    foto: 'cookie-nozes-chocolate',
    alt: 'Foto do doce fictício',
    opcoes: [{ id: 'unidade', nome: 'Unidade', preco: 900 }],
    venda: true,
    exemplo: true,
  },
  {
    id: 'sazonal-desligado',
    nome: 'Ovo fora de época',
    categoria: 'pascoa',
    descricao: 'Descrição do sazonal.',
    detalhes: 'Detalhes do sazonal.',
    foto: 'ovo-de-cookie-chocolate',
    alt: 'Foto do sazonal',
    opcoes: [{ id: 'unidade', nome: 'Unidade', preco: 7500 }],
    venda: false,
    avisoSemVenda: 'Volta na Páscoa',
  },
  {
    id: 'sazonal-ligado',
    nome: 'Ovo à venda',
    categoria: 'pascoa',
    descricao: 'Descrição do sazonal.',
    detalhes: 'Detalhes do sazonal.',
    foto: 'ovo-de-cookie-chocolate',
    alt: 'Foto do sazonal',
    opcoes: [{ id: 'unidade', nome: 'Unidade', preco: 7500 }],
    venda: true,
    avisoSemVenda: 'Volta na Páscoa',
  },
]
