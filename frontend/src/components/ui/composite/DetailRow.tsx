import { cx } from '../../../utils/cx'

export function DetailRow({
  label,
  value,
  className,
}: {
  label: string
  value: string
  className?: string
}) {
  return (
    <div
      className={cx(
        'flex items-start justify-between gap-2 border-b border-purple-100 pb-3 last:border-b-0',
        className,
      )}
    >
      <span className="text-sm text-gray-600">{label}</span>
      <span className="text-right font-semibold text-gray-900">{value}</span>
    </div>
  )
}
