import { cx } from '../../utils/cx'

type StatusBadgeProps = {
  value: string
}

const positiveStatuses = ['ACTIVO', 'ACTIVA', 'DISPONIBLE', 'PAGADO', 'APROBADO', 'ENTREGADO']
const warningStatuses = ['PENDIENTE', 'ESPERANDO_PAGO', 'EN_PREPARACION', 'EN_CAMINO', 'PREPARANDO', 'ACEPTADO', 'LISTO']

export function StatusBadge({ value }: StatusBadgeProps) {
  const normalized = value.toUpperCase()

  return (
    <span
      className={cx(
        'inline-flex rounded-full px-3 py-1 text-xs font-bold',
        positiveStatuses.includes(normalized) && 'bg-emerald-100 text-emerald-700',
        warningStatuses.includes(normalized) && 'bg-amber-100 text-amber-700',
        !positiveStatuses.includes(normalized) && !warningStatuses.includes(normalized) && 'bg-rose-100 text-rose-700',
      )}
    >
      {value.replaceAll('_', ' ')}
    </span>
  )
}
