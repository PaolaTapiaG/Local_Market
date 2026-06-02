import type { ReactNode } from 'react'
import { cx } from '../../../utils/cx'

export function Badge({
  children,
  className,
  variant = 'default',
}: {
  children: ReactNode
  className?: string
  variant?: 'default' | 'orange' | 'light'
}) {
  const variants = {
    default: 'bg-orange-100 text-orange-700',
    orange: 'bg-orange-600 text-white',
    light: 'bg-orange-50 text-orange-600 border border-orange-200',
  }
  return (
    <span className={cx(
      'inline-flex items-center rounded-full px-3 py-1 text-sm font-medium',
      variants[variant],
      className,
    )}>
      {children}
    </span>
  )
}
