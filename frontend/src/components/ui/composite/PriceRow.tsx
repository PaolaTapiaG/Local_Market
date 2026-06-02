import { cx } from '../../../utils/cx'

export function PriceRow({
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
        'flex justify-between gap-3 text-sm',
        className,
      )}
    >
      <span className="text-gray-600">{label}</span>
      <span className="font-semibold text-gray-900">{value}</span>
    </div>
  )
}
