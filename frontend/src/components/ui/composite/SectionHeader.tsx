import type { ReactNode } from 'react'
import { Eyebrow } from '../primitives/Eyebrow'

export function SectionHeader({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string
  title: string
  action?: ReactNode
}) {
  return (
    <div className="mb-5 flex items-start justify-between gap-3">
      <div>
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
      </div>
      {action}
    </div>
  )
}
