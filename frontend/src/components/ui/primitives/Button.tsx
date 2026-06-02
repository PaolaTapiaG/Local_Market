import type { ButtonHTMLAttributes } from 'react'
import { cx } from '../../../utils/cx'

export function Button({
  children,
  className,
  variant = 'primary',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'tertiary'
}) {
  const variants = {
    primary: 'bg-gradient-to-r from-orange-600 to-orange-700 text-white shadow-lg shadow-orange-600/30 hover:from-orange-700 hover:to-orange-800 disabled:from-orange-400 disabled:to-orange-400',
    secondary: 'bg-white text-orange-600 border-2 border-orange-600 hover:bg-orange-50',
    tertiary: 'bg-orange-50 text-orange-600 hover:bg-orange-100',
  }
  return (
    <button
      className={cx(
        'inline-flex items-center justify-center rounded-xl px-5 py-3 font-semibold transition disabled:cursor-wait disabled:opacity-70',
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
