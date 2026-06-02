import type { ReactNode } from 'react'
import { Badge, Card, SectionHeader } from '../ui'

type PanelLayoutProps = {
  eyebrow: string
  title: string
  description: string
  badge?: string
  children: ReactNode
}

export function PanelLayout({ eyebrow, title, description, badge, children }: PanelLayoutProps) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-8">
      <Card className="mb-6 border-purple-200/60 bg-linear-to-r from-white via-purple-50 to-white">
        <SectionHeader
          eyebrow={eyebrow}
          title={title}
          action={badge ? <Badge variant="light">{badge}</Badge> : null}
        />
        <p className="max-w-3xl text-gray-600">{description}</p>
      </Card>
      {children}
    </section>
  )
}
