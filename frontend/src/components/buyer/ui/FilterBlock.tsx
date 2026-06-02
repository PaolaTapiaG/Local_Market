import type { ReactNode } from 'react'

interface FilterBlockProps {
  title: string
  children: ReactNode
}

export function FilterBlock({ title, children }: FilterBlockProps) {
  return (
    <div className="mb-5">
      <h3 className="mb-3 text-sm font-black text-[#4d392d]">{title}</h3>
      {children}
    </div>
  )
}
