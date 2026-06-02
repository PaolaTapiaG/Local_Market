import type { ReactNode } from 'react'
import { cx } from '../../../utils/cx'

export function CategoryCard({
  icon,
  name,
  count,
  selected,
  onClick,
}: {
  icon: ReactNode
  name: string
  count?: number
  selected?: boolean
  onClick?: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={cx(
        'flex flex-col items-center gap-2 rounded-2xl px-4 py-4 transition',
        selected
          ? 'border-2 border-orange-600 bg-orange-50 text-orange-700 shadow-lg shadow-orange-600/20'
          : 'border-2 border-orange-200/40 bg-white text-gray-700 hover:border-orange-300 hover:bg-orange-50/50',
      )}
    >
      <div className="text-2xl">{icon}</div>
      <div className="text-center">
        <p className="text-sm font-semibold leading-tight">{name}</p>
        {count !== undefined && (
          <p className="text-xs text-gray-500">{count} productos</p>
        )}
      </div>
    </button>
  )
}
