import { buildCircularSegments } from '../../utils/circularChart'
import { SellerIcon } from './SellerIcon'

export type CategorySlice = {
  color: string
  label: string
  value: number
}

type CategoryChartProps = {
  categories: CategorySlice[]
  total: string
}

export function CategoryChart({ categories, total }: CategoryChartProps) {
  const radius = 48
  const circumference = 2 * Math.PI * radius
  const segments = buildCircularSegments(categories, circumference, (category) => category.value)

  return (
    <section className="min-w-0 rounded-[18px] border border-[#e8dccb] bg-white/95 p-5 shadow-[0_16px_36px_rgba(75,56,38,0.10)]">
      <div className="mb-5 flex items-center gap-2">
        <SellerIcon className="h-5 w-5 text-[#7a3d22]" name="store" />
        <h3 className="text-lg font-black text-[#2f2118]">Ventas por categoria</h3>
      </div>

      <div className="grid items-center gap-6 sm:grid-cols-[150px_1fr]">
        <svg className="mx-auto h-36 w-36 -rotate-90" viewBox="0 0 140 140" role="img" aria-label="Grafico circular de ventas por categoria">
          <circle key="track" cx="70" cy="70" fill="none" r={radius} stroke="#efe3d2" strokeWidth="30" />
          {segments.map((segment) => (
            <circle
              key={segment.key}
              cx="70"
              cy="70"
              fill="none"
              r={radius}
              stroke={segment.item.color}
              strokeDasharray={`${segment.dash} ${segment.gap}`}
              strokeDashoffset={getSafeOffset(segment.offset)}
              strokeWidth="30"
            />
          ))}
          <circle key="center" cx="70" cy="70" fill="#fffaf2" r="30" />
        </svg>

        <div className="space-y-3">
          {segments.map((segment) => (
            <div key={segment.key} className="flex items-center justify-between gap-3 text-sm font-bold text-[#4b3425]">
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: segment.item.color }} />
                {segment.item.label}
              </span>
              <span>{segment.percent}%</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-[#eadcc8] pt-4">
        <span className="font-black text-[#4b3425]">Total</span>
        <span className="text-lg font-black text-[#2f2118]">{total}</span>
      </div>
    </section>
  )
}

function getSafeOffset(offset: number) {
  return Number.isFinite(offset) ? -offset : 0
}
