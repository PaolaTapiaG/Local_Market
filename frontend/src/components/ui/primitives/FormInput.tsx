import type { InputHTMLAttributes } from 'react'
import { cx } from '../../../utils/cx'

export function FormInput({
  label,
  error,
  helperText,
  icon,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label?: string
  error?: boolean
  helperText?: string
  icon?: React.ReactNode
}) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-semibold text-gray-800 mb-2">
          {label}
        </label>
      )}
      
      <div className="relative">
        <input
          className={cx(
            'w-full rounded-xl border px-4 py-3 text-gray-900 outline-none transition',
            'bg-white/90 focus:ring-4',
            error
              ? 'border-red-400 focus:border-red-600 focus:ring-red-100'
              : 'border-orange-300 focus:border-orange-600 focus:ring-orange-100',
            icon ? 'pl-10' : undefined,
            className,
          )}
          {...props}
        />
        {icon && (
          <div className="absolute left-3 top-3 text-gray-500">
            {icon}
          </div>
        )}
      </div>

      {helperText && (
        <p className={cx(
          'mt-1 text-sm',
          error ? 'text-red-600' : 'text-gray-600',
        )}>
          {helperText}
        </p>
      )}
    </div>
  )
}
