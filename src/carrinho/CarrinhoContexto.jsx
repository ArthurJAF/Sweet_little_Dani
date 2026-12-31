import { createContext, use, useEffect, useReducer, useState } from 'react'

import { gravarCarrinho, lerCarrinho } from './armazenamento.js'
import { carrinhoReducer } from './reducer.js'

const CarrinhoContexto = createContext(null)

export function CarrinhoProvider({ children }) {
  const [inicial] = useState(lerCarrinho)
  const [itens, enviar] = useReducer(carrinhoReducer, inicial.itens)

  useEffect(() => {
    gravarCarrinho(itens)
  }, [itens])

  return (
    <CarrinhoContexto value={{ itens, enviar, removidos: inicial.removidos }}>
      {children}
    </CarrinhoContexto>
  )
}

export function useCarrinho() {
  return use(CarrinhoContexto)
}
