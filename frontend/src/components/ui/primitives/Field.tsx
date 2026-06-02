import type { ReactNode } from 'react'

export function Field({
  label,
  htmlFor,
  children,
}: {
  label: string
  htmlFor: string
  children: ReactNode
}) {
  return (
    <div>
      <label className="block font-semibold text-gray-800" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
    </div>
  )
}
