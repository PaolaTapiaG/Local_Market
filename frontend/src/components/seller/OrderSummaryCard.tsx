import { SellerIcon, type SellerIconName } from './SellerIcon'

type OrderSummaryTone = 'blue' | 'green' | 'orange' | 'purple'

export type OrderSummary = {
  icon: SellerIconName
  label: string
  tone: OrderSummaryTone
  value: string
  variation: string
}

type OrderSummaryCardProps = {
  summary: OrderSummary
}

const toneStyles: Record<OrderSummaryTone, { circle: string; icon: string }> = {
  blue: { circle: 'bg-[#dceafa]', icon: 'text-[#3b6ea5]' },
  green: { circle: 'bg-[#e2ebc5]', icon: 'text-[#52682b]' },
  orange: { circle: 'bg-[#ffddb2]', icon: 'text-[#b95d22]' },
  purple: { circle: 'bg-[#eadcf3]', icon: 'text-[#734b8b]' },
}

export function OrderSummaryCard({ summary }: OrderSummaryCardProps) {
  const tone = toneStyles[summary.tone]

  return (
    <article className="rounded-[18px] border border-[#e8dccb] bg-white/95 p-5 shadow-[0_16px_36px_rgba(75,56,38,0.10)]">
      <div className="flex items-center gap-4">
        <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-full ${tone.circle}`}>
          <SellerIcon className={`h-7 w-7 ${tone.icon}`} name={summary.icon} />
        </span>
        <div>
          <p className="text-sm font-bold text-[#4b3425]">{summary.label}</p>
          <p className="mt-2 text-3xl font-black leading-none text-[#2f2118]">{summary.value}</p>
        </div>
      </div>
      <p className="mt-5 text-sm font-semibold text-[#597126]">↑ {summary.variation}</p>
    </article>
  )
}
