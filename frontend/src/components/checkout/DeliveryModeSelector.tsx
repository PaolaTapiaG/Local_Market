import type { ModoEntrega } from '../../types/marketplace'
import { cx, selectableVariants } from '../ui'

type DeliveryModeSelectorProps = {
  modoEntrega: ModoEntrega
  onCambiarModo: (modo: ModoEntrega) => void
}

export function DeliveryModeSelector({ modoEntrega, onCambiarModo }: DeliveryModeSelectorProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <button
        className={cx(
          'rounded-xl border-2 px-4 py-3 text-left transition',
          modoEntrega === 'entrega'
            ? selectableVariants.selected
            : selectableVariants.unselected,
        )}
        type="button"
        onClick={() => onCambiarModo('entrega')}
      >
        <span className="block font-semibold">Entrega</span>
        <span className="text-xs">Costo segun distancia</span>
      </button>
      <button
        className={cx(
          'rounded-xl border-2 px-4 py-3 text-left transition',
          modoEntrega === 'recojo'
            ? selectableVariants.selected
            : selectableVariants.unselected,
        )}
        type="button"
        onClick={() => onCambiarModo('recojo')}
      >
        <span className="block font-semibold">Recojo</span>
        <span className="text-xs">Sin costo de entrega</span>
      </button>
    </div>
  )
}
