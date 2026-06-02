import { SellerIcon, type SellerIconName } from './SellerIcon'

export type StoreInsight = {
  helper: string
  icon: SellerIconName
  lineColor: string
  title: string
  values: number[]
  value: string
}

type StoreInsightCardProps = {
  insight: StoreInsight
}

export function StoreInsightCard({ insight }: StoreInsightCardProps) {
  const width = 220
  const height = 70
  const max = Math.max(...insight.values)
  const min = Math.min(...insight.values)
  const points = insight.values.map((value, index) => {
    const x = (index / (insight.values.length - 1)) * width
    const y = height - ((value - min) / Math.max(max - min, 1)) * (height - 16) - 8
    return `${x},${y}`
  }).join(' ')

  return (
    <section className="min-w-0 rounded-[18px] border border-[#e8dccb] bg-white/95 p-5 shadow-[0_16px_36px_rgba(75,56,38,0.10)]">
      <div className="flex items-start gap-4">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[#e7edc6] text-[#53602f]">
          <SellerIcon className="h-8 w-8" name={insight.icon} />
        </span>
        <div>
          <h3 className="text-sm font-black text-[#2f2118]">{insight.title}</h3>
          <p className="mt-2 text-3xl font-black leading-none text-[#2f2118]">{insight.value}</p>
          <p className="mt-2 text-sm font-semibold text-[#597126]">↑ {insight.helper}</p>
        </div>
      </div>
      <svg className="mt-6 h-20 w-full" preserveAspectRatio="none" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Tendencia de ${insight.title}`}>
        <polyline fill="none" points={points} stroke={insight.lineColor} strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" />
      </svg>
    </section>
  )
}
