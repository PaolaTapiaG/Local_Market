import type { ReactNode } from 'react'
import { cx } from '../../../utils/cx'

export function Grid({
  children,
  cols = 1,
  gap = 4,
  className,
}: {
  children: ReactNode
  cols?: 1 | 2 | 3 | 4 | 6
  gap?: 2 | 3 | 4 | 6 | 8
  className?: string
}) {
  const gridCols = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
    6: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6',
  }

  const gaps = {
    2: 'gap-2',
    3: 'gap-3',
    4: 'gap-4',
    6: 'gap-6',
    8: 'gap-8',
  }

  return (
    <div className={cx('grid', gridCols[cols], gaps[gap], className)}>
      {children}
    </div>
  )
}

export function Section({
  title,
  subtitle,
  children,
  className,
  action,
}: {
  title: string
  subtitle?: string
  children: ReactNode
  className?: string
  action?: ReactNode
}) {
  return (
    <section className={cx('py-12', className)}>
      <div className="mx-auto max-w-7xl px-5">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-black text-gray-950">{title}</h2>
            {subtitle && (
              <p className="mt-2 text-gray-600">{subtitle}</p>
            )}
          </div>
          {action && <div>{action}</div>}
        </div>

        {children}
      </div>
    </section>
  )
}

export function Container({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cx('mx-auto max-w-7xl px-5', className)}>
      {children}
    </div>
  )
}
