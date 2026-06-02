import { SellerIcon, type SellerIconName } from './SellerIcon'

type MetricTone = 'clay' | 'green' | 'olive' | 'orange' | 'yellow'

export type SellerMetric = {
  helper: string
  icon: SellerIconName
  label: string
  tone: MetricTone
  trend: 'flat' | 'star' | 'up'
  value: string
}

const toneStyles: Record<MetricTone, { circle: string; icon: string; helper: string }> = {
  clay: {
    circle: 'bg-[#ffd8c5]',
    helper: 'text-[#6b6e2f]',
    icon: 'text-[#8d3e22]',
  },
  green: {
    circle: 'bg-[#e7edc6]',
    helper: 'text-[#597126]',
    icon: 'text-[#4f621e]',
  },
  olive: {
    circle: 'bg-[#dfe6bd]',
    helper: 'text-[#4d5f27]',
    icon: 'text-[#53602f]',
  },
  orange: {
    circle: 'bg-[#ffddb2]',
    helper: 'text-[#6f5f2b]',
    icon: 'text-[#b95d22]',
  },
  yellow: {
    circle: 'bg-[#ffe5a8]',
    helper: 'text-[#8a6420]',
    icon: 'text-[#b26a16]',
  },
}

export function MetricCard({ helper, icon, label, tone, trend, value }: SellerMetric) {
  const styles = toneStyles[tone]

  return (
    <article className="rounded-[18px] border border-[#e8dccb] bg-white/95 p-5 shadow-[0_16px_36px_rgba(75,56,38,0.10)]">
      <div className="flex items-start gap-4">
        <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-full ${styles.circle}`}>
          <SellerIcon className={`h-7 w-7 ${styles.icon}`} name={icon} />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-bold text-[#4b3425]">{label}</p>
          <p className="mt-2 text-3xl font-black leading-none text-[#2f2118]">{value}</p>
        </div>
      </div>
      <p className={`mt-5 flex items-center gap-2 text-sm font-semibold ${styles.helper}`}>
        {trend === 'up' ? <span className="text-lg leading-none">↑</span> : null}
        {trend === 'flat' ? <span className="text-lg leading-none">−</span> : null}
        {trend === 'star' ? <SellerIcon className="h-4 w-4 fill-[#e5a22a] text-[#e5a22a]" name="star" /> : null}
        {helper}
      </p>
    </article>
  )
}
