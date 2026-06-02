import { SellerIcon } from './SellerIcon'

export type EarningsPoint = {
  label: string
  value: number
}

export type EarningsSummaryItem = {
  label: string
  value: string
}

type EarningsChartProps = {
  points: EarningsPoint[]
  summary: EarningsSummaryItem[]
}

export function EarningsChart({ points, summary }: EarningsChartProps) {
  const width = 680
  const height = 285
  const left = 54
  const right = 24
  const top = 24
  const chartHeight = 190
  const chartWidth = width - left - right
  const maxValue = Math.max(2000, ...points.map((point) => point.value))

  const coordinates = points.map((point, index) => {
    const x = left + (index / Math.max(points.length - 1, 1)) * chartWidth
    const y = top + chartHeight - (point.value / maxValue) * chartHeight
    return { ...point, x, y }
  })

  const linePoints = coordinates.map((point) => `${point.x},${point.y}`).join(' ')
  const areaPath = coordinates.length
    ? `M ${coordinates[0].x} ${top + chartHeight} L ${coordinates.map((point) => `${point.x} ${point.y}`).join(' L ')} L ${coordinates[coordinates.length - 1].x} ${top + chartHeight} Z`
    : ''
  const visibleLabels = coordinates.filter((_, index) => index % 5 === 0 || index === coordinates.length - 1)

  return (
    <section className="rounded-[18px] border border-[#e8dccb] bg-white/95 p-5 shadow-[0_16px_36px_rgba(75,56,38,0.10)]">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-lg font-black text-[#2f2118]">Evolución de ingresos</h3>
        <button className="inline-flex items-center gap-2 rounded-lg border border-[#e2cdb4] bg-white px-3 py-2 text-sm font-black text-[#4b3425]" type="button">
          Diario
          <SellerIcon className="h-4 w-4 rotate-90" name="chevron-right" />
        </button>
      </div>

      <svg className="h-auto w-full" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Evolución de ingresos de mayo">
        <defs>
          <linearGradient id="earningsFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#cf5a2f" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#cf5a2f" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[0, 500, 1000, 1500, 2000].map((value) => {
          const y = top + chartHeight - (value / maxValue) * chartHeight
          return (
            <g key={value}>
              <line stroke="#eadcc8" strokeDasharray="4 5" x1={left} x2={width - right} y1={y} y2={y} />
              <text fill="#5f4c3a" fontSize="12" fontWeight="700" textAnchor="end" x={left - 12} y={y + 4}>
                Bs {value.toLocaleString('es-BO')}
              </text>
            </g>
          )
        })}
        <path d={areaPath} fill="url(#earningsFill)" />
        <polyline fill="none" points={linePoints} stroke="#cf5a2f" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" />
        {coordinates.map((point) => (
          <circle key={`${point.label}-${point.value}`} cx={point.x} cy={point.y} fill="#fffaf2" r="5" stroke="#cf5a2f" strokeWidth="3" />
        ))}
        <line stroke="#d7c6ae" x1={left} x2={width - right} y1={top + chartHeight} y2={top + chartHeight} />
        {visibleLabels.map((point) => (
          <text key={point.label} fill="#5f4c3a" fontSize="12" fontWeight="700" textAnchor="middle" x={point.x} y={top + chartHeight + 28}>
            {point.label}
          </text>
        ))}
      </svg>

      <div className="mt-4 grid gap-3 border-t border-[#eadcc8] pt-4 sm:grid-cols-2 xl:grid-cols-4">
        {summary.map((item) => (
          <div key={item.label} className="border-[#eadcc8] sm:border-r sm:last:border-r-0 sm:pr-4">
            <p className="text-xs font-bold text-[#6f5b49]">{item.label}</p>
            <p className="mt-1 text-base font-black text-[#2f2118]">{item.value}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
