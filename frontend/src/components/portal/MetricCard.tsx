import type { ReactNode } from 'react'

type MetricCardProps = {
  label: string
  value: string | number
  helper?: string
  accent?: ReactNode
}

export function MetricCard({ label, value, helper, accent }: MetricCardProps) {
  return (
    <article className="rounded-2xl border border-purple-200/50 bg-white p-5 shadow-lg shadow-purple-900/5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-gray-500">{label}</p>
          <p className="mt-2 text-3xl font-black text-gray-950">{value}</p>
        </div>
        {accent ? <div className="rounded-xl bg-purple-50 px-3 py-2 text-sm font-bold text-purple-700">{accent}</div> : null}
      </div>
      {helper ? <p className="mt-3 text-sm text-gray-500">{helper}</p> : null}
    </article>
  )
}
