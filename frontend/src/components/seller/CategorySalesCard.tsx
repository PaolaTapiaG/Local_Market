import { buildCircularSegments } from '../../utils/circularChart'
import type { CategorySlice } from './CategoryChart'

type CategorySalesCardProps = {
  categories: CategorySlice[]
}

export function CategorySalesCard({ categories }: CategorySalesCardProps) {
  const radius = 46
  const circumference = 2 * Math.PI * radius
  const segments = buildCircularSegments(categories, circumference, (category) => category.value)

  return (
    <section className="min-w-0 rounded-[18px] border border-[#e8dccb] bg-white/95 p-5 shadow-[0_16px_36px_rgba(75,56,38,0.10)]">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-lg font-black text-[#2f2118]">Categorias mas vendidas</h3>
        <button className="text-sm font-black text-[#cf5a2f]" type="button">Ver reporte</button>
      </div>

      <div className="grid items-center gap-5 sm:grid-cols-[150px_1fr]">
        <svg className="mx-auto h-36 w-36 -rotate-90" viewBox="0 0 140 140" role="img" aria-label="Categorias mas vendidas">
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
          <circle key="center" cx="70" cy="70" fill="#fffaf2" r="29" />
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

      <button className="mt-5 w-full border-t border-[#eadcc8] pt-4 text-sm font-black text-[#cf5a2f]" type="button">
        Explorar categorias
      </button>
    </section>
  )
}

function getSafeOffset(offset: number) {
  return Number.isFinite(offset) ? -offset : 0
}
