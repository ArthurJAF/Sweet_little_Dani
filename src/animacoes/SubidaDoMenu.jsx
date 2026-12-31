import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(useGSAP, ScrollTrigger)

/**
 * Acompanha a rolagem da abertura: a logo rola do centro até o canto do menu, e
 * os links sobem um depois do outro, em onda, e chegam ao topo mais juntos.
 * Prender o menu no topo é trabalho do CSS, então ele funciona sem esta animação.
 */
export default function SubidaDoMenu({ menu }) {
  useGSAP(
    () => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        const abertura = menu.current.previousElementSibling
        const logoDaAbertura = abertura.querySelector('.abertura-logo')
        const logo = menu.current.querySelector('.menu-logo')
        const faixa = logo.parentElement
        const lista = menu.current.querySelector('ul')
        const itens = gsap.utils.toArray(lista.children)
        const meio = (itens.length - 1) / 2
        const aproximar = () => parseFloat(getComputedStyle(lista).columnGap) * 0.6

        let medidas
        const medir = () => {
          const estilo = getComputedStyle(menu.current)
          const pequena = parseFloat(estilo.getPropertyValue('--logo-menu'))
          const margem = parseFloat(estilo.getPropertyValue('--logo-margem'))
          const grande = logoDaAbertura.offsetWidth
          const centro = margem + pequena / 2
          medidas = {
            escala: pequena / grande,
            x: logoDaAbertura.offsetLeft + grande / 2 - faixa.offsetLeft - centro,
            y:
              logoDaAbertura.offsetTop +
              grande / 2 -
              abertura.offsetHeight -
              menu.current.offsetHeight / 2,
            // Quanto os links andam para a logo caber, em telas estreitas.
            desvio: Math.max(0, margem + pequena + 4 - lista.offsetLeft),
          }
          // Fica no tamanho grande e encolhe: ampliar uma imagem pequena borraria.
          gsap.set(logo, {
            width: grande,
            height: grande,
            left: centro - grande / 2,
            top: (menu.current.offsetHeight - grande) / 2,
            '--contorno': `${3 / medidas.escala}px`,
          })
        }
        medir()
        menu.current.dataset.animada = ''
        ScrollTrigger.addEventListener('refreshInit', medir)

        gsap
          .timeline({
            defaults: { ease: 'power1.inOut', duration: 1 },
            scrollTrigger: {
              trigger: abertura,
              start: 0,
              end: 'bottom top',
              scrub: 0.3,
              invalidateOnRefresh: true,
            },
          })
          // Vai para a esquerda, então gira para a esquerda, e termina em pé.
          .fromTo(
            logo,
            { x: () => medidas.x, y: () => medidas.y, scale: 1, rotation: 0 },
            { x: 0, y: 0, scale: () => medidas.escala, rotation: -720 },
            0,
          )
          .to(lista, { x: () => medidas.desvio }, 0)
          .to(itens, { x: (i) => (meio - i) * aproximar() }, 0)
          .to(itens, { keyframes: { y: [0, 12, 0] }, ease: 'none', duration: 0.6, stagger: 0.13 }, 0)

        const nav = menu.current
        return () => {
          ScrollTrigger.removeEventListener('refreshInit', medir)
          delete nav.dataset.animada
        }
      })
    },
    { scope: menu },
  )

  return null
}
