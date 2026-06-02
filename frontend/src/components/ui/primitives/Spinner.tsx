import { cx } from '../../../utils/cx'

export function Spinner({
  size = 'md',
  color = 'purple',
  className,
}: {
  size?: 'sm' | 'md' | 'lg'
  color?: 'purple' | 'white'
  className?: string
}) {
  const sizeClasses = {
    sm: 'h-4 w-4 border-2',
    md: 'h-10 w-10 border-4',
    lg: 'h-16 w-16 border-4',
  }

  const colorClasses = {
    purple: 'border-purple-200 border-t-purple-600',
    white: 'border-white border-t-transparent',
  }

  return (
    <span
      className={cx(
        'inline-block animate-spin rounded-full',
        sizeClasses[size],
        colorClasses[color],
        className,
      )}
    />
  )
}
