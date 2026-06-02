import { SellerIcon, type SellerIconName } from './SellerIcon'

type PaymentMetricTone = 'green' | 'olive' | 'orange' | 'yellow' | 'blue'

export type PaymentMetric = {
  helper: string
  icon: SellerIconName
  label: string
  tone: PaymentMetricTone
  value: string
}

const toneStyles: Record<PaymentMetricTone, { circle: string; helper: string; icon: string }> = {
  green: {
    circle: 'bg-[#dfe8bd]',
    helper: 'text-[#536b25]',
    icon: 'text-[#53602f]',
  },
  olive: {
    circle: 'bg-[#e8edcf]',
    helper: 'text-[#536b25]',
    icon: 'text-[#5b6b2f]',
  },
  orange: {
    circle: 'bg-[#ffd6a6]',
    helper: 'text-[#cf5a2f]',
    icon: 'text-[#a94b24]',
  },
  yellow: {
    circle: 'bg-[#ffe4a6]',
    helper: 'text-[#9b641c]',
    icon: 'text-[#9b641c]',
  },
  blue: {
    circle: 'bg-[#dbeafe]',
    helper: 'text-[#1e3a8a]',
    icon: 'text-[#1d4ed8]',
  },
}

export function PaymentMetricCard({ helper, icon, label, tone, value }: PaymentMetric) {
  const styles = toneStyles[tone] ?? toneStyles.yellow

  return (
    <article className="rounded-[18px] border border-[#e8dccb] bg-white/95 p-5 shadow-[0_16px_36px_rgba(75,56,38,0.10)]">
      <div className="flex items-start gap-4">
        <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-full ${styles.circle}`}>
          <SellerIcon className={`h-7 w-7 ${styles.icon}`} name={icon} />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-bold text-[#4b3425]">{label}</p>
          <p className="mt-2 text-2xl font-black leading-tight text-[#2f2118]">{value}</p>
        </div>
      </div>
      <p className={`mt-5 text-sm font-black ${styles.helper}`}>{helper}</p>
    </article>
  )
}
