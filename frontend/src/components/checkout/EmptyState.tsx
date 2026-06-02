import { theme } from '../ui'
import { cx } from '../ui'

export function EmptyState() {
  return (
    <div className={cx(
      'rounded-lg border-2 border-dashed py-12 text-center',
      theme.borderDashed,
      theme.gradientBadge,
    )}>
      <p className="text-lg text-gray-600">
        Selecciona un producto para ver el resumen
      </p>
    </div>
  )
}
