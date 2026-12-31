import { useEffect, useState } from 'react'

/**
 * Diz qual das seções a pessoa está vendo, ou null antes da primeira.
 * Vale a última que já passou de um terço da tela. No fim da página vale a
 * última de todas, que é baixa e pode nunca chegar a essa altura.
 */
export function useSecaoAtual(destinos) {
  const [atual, setAtual] = useState(null)

  useEffect(() => {
    const secoes = destinos.map((destino) => document.querySelector(destino))

    const conferir = () => {
      const { scrollHeight, clientHeight } = document.documentElement
      const noFim = window.scrollY > 0 && window.scrollY + clientHeight >= scrollHeight - 2
      const chegou = (secao) => secao.getBoundingClientRect().top <= clientHeight / 3
      const posicao = noFim ? secoes.length - 1 : secoes.findLastIndex(chegou)
      setAtual(destinos[posicao] ?? null)
    }

    conferir()
    window.addEventListener('scroll', conferir, { passive: true })
    // Filtrar os doces ou girar o celular muda a altura da página, sem rolar.
    const tamanho = new ResizeObserver(conferir)
    tamanho.observe(document.body)
    return () => {
      window.removeEventListener('scroll', conferir)
      tamanho.disconnect()
    }
  }, [destinos])

  return atual
}
