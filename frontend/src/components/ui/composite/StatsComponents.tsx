import type { ReactNode } from 'react'
import { cx } from '../../../utils/cx'

export function StatCard({
  icon,
  label,
  value,
  trend,
  trendLabel,
  className,
}: {
  icon?: ReactNode
  label: string
  value: string | number
  trend?: 'up' | 'down' | 'neutral'
  trendLabel?: string
  className?: string
}) {
  const trendColors = {
    up: 'text-green-600 bg-green-50',
    down: 'text-red-600 bg-red-50',
    neutral: 'text-gray-600 bg-gray-50',
  }

  return (
    <div className={cx(
      'rounded-2xl border border-orange-200/40 bg-white p-6 shadow-lg shadow-orange-600/10',
      className,
    )}>
      <div className="flex items-start justify-between">
        <div>
          {icon && <div className="mb-3 text-2xl">{icon}</div>}
          <p className="text-sm font-semibold text-gray-600 mb-1">{label}</p>
          <p className="text-2xl font-black text-gray-900">{value}</p>
        </div>
        {trend && trendLabel && (
          <div className={cx(
            'rounded-lg px-3 py-1 text-xs font-semibold',
            trendColors[trend],
          )}>
            {trend === 'up' && '↑'} {trend === 'down' && '↓'} {trendLabel}
          </div>
        )}
      </div>
    </div>
  )
}

export function MetricsGrid({
  children,
}: {
  children: ReactNode
}) {
  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      {children}
    </div>
  )
}
