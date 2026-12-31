import AvisoDeRemovidos from './carrinho/AvisoDeRemovidos.jsx'
import { CarrinhoProvider } from './carrinho/CarrinhoContexto.jsx'
import Abertura from './secoes/Abertura.jsx'
import Contato from './secoes/Contato.jsx'
import Menu from './secoes/Menu.jsx'
import Produtos from './secoes/Produtos.jsx'
import Sobre from './secoes/Sobre.jsx'

export default function App() {
  return (
    <CarrinhoProvider>
      <Abertura />
      <Menu />
      <main>
        <Sobre />
        <Produtos />
        <Contato />
      </main>
      <AvisoDeRemovidos />
    </CarrinhoProvider>
  )
}
