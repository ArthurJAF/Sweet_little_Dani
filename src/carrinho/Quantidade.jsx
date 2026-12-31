import '../estilos/quantidade.css'

/**
 * Botões de menos e mais. A quantidade mínima é 1.
 * `de` diz a que a quantidade se refere, quando há várias na mesma tela.
 */
export default function Quantidade({ valor, aoMudar, de }) {
  const noMinimo = valor <= 1
  const complemento = de ? ` de ${de}` : ''

  return (
    <div className="quantidade" role="group" aria-label={`Quantidade${complemento}`}>
      {/* aria-disabled, e não disabled, para o teclado não perder o foco ao chegar em 1. */}
      <button
        type="button"
        aria-label={`Diminuir quantidade${complemento}`}
        aria-disabled={noMinimo}
        onClick={() => {
          if (!noMinimo) aoMudar(valor - 1)
        }}
      >
        −
      </button>
      <output>{valor}</output>
      <button
        type="button"
        aria-label={`Aumentar quantidade${complemento}`}
        onClick={() => aoMudar(valor + 1)}
      >
        +
      </button>
    </div>
  )
}
