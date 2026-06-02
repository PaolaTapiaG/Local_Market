import type { ReactNode } from 'react'
import { cx } from '../../../utils/cx'

export function Card({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <section className={cx(
      'rounded-2xl border border-orange-200/40 bg-white/95 p-6 shadow-lg shadow-orange-600/10 backdrop-blur',
      className,
    )}>
      {children}
    </section>
  )
}
