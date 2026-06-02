import type { ReactNode } from 'react'
import { cx } from '../../../utils/cx'

export function Modal({
  isOpen,
  onClose,
  title,
  children,
  actions,
  size = 'md',
}: {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  actions?: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
}) {
  if (!isOpen) return null

  const sizes = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-2xl',
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div
        onClick={(e) => e.stopPropagation()}
        className={cx(
          'relative w-full rounded-2xl bg-white shadow-2xl',
          sizes[size],
          'mx-4 max-h-[90vh] overflow-y-auto',
        )}
      >
        {/* Header */}
        {title && (
          <div className="flex items-center justify-between border-b border-orange-200/40 px-6 py-4">
            <h2 className="text-xl font-bold text-gray-900">{title}</h2>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-gray-500 hover:bg-orange-50 hover:text-gray-700 transition"
            >
              <span className="text-xl">✕</span>
            </button>
          </div>
        )}

        {/* Content */}
        <div className="px-6 py-4">
          {children}
        </div>

        {/* Actions */}
        {actions && (
          <div className="border-t border-orange-200/40 bg-gray-50 px-6 py-4">
            {actions}
          </div>
        )}
      </div>
    </div>
  )
}
