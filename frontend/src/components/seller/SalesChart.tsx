import { SellerIcon } from './SellerIcon'

export type SalesPoint = {
  date: string
  value: number
}

export type SalesSummaryItem = {
  label: string
  value: string
}

type SalesChartProps = {
  data: SalesPoint[]
  summary: SalesSummaryItem[]
}

export function SalesChart({ data, summary }: SalesChartProps) {
  const width = 720
  const height = 240
  const padding = 32
  const values = data.map((point) => point.value)
  const min = 0
  const max = Math.max(...values, 1600)
  const xDenominator = Math.max(data.length - 1, 1)
  const points = data.map((point, index) => {
    const x = data.length === 1
      ? width / 2
      : padding + (index / xDenominator) * (width - padding * 2)
    const y = height - padding - ((point.value - min) / (max - min)) * (height - padding * 2)
    return { ...point, x, y }
  })
  const linePath = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ')
  const areaPath = `${linePath} L ${width - padding} ${height - padding} L ${padding} ${height - padding} Z`
  const yLabels = [1600, 1200, 800, 400, 0]
  const labelIndexes = Array.from(
    new Set(
      Array.from({ length: Math.min(7, data.length) }, (_, index) =>
        Math.round((index / Math.max(Math.min(7, data.length) - 1, 1)) * (data.length - 1)),
      ),
    ),
  )

  return (
    <section className="min-w-0 rounded-[18px] border border-[#e8dccb] bg-white/95 p-5 shadow-[0_16px_36px_rgba(75,56,38,0.10)]">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <SellerIcon className="h-5 w-5 text-[#7a3d22]" name="chart" />
          <h3 className="text-lg font-black text-[#2f2118]">Ventas en el tiempo</h3>
        </div>
        <button className="rounded-lg border border-[#e0ccb6] px-3 py-2 text-sm font-bold text-[#4b3425] transition hover:bg-[#fbf1e5]" type="button">
          Diario
        </button>
      </div>

      <div className="overflow-hidden rounded-xl bg-[#fffaf2]">
        <svg className="h-auto w-full" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Gráfico de línea de ventas">
          <defs>
            <linearGradient id="salesArea" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#d85d2f" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#d85d2f" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {yLabels.map((label) => {
            const y = height - padding - ((label - min) / (max - min)) * (height - padding * 2)
            return (
              <g key={label}>
                <line stroke="#eadcc8" strokeDasharray="4 5" x1={padding} x2={width - padding} y1={y} y2={y} />
                <text fill="#6f5b49" fontSize="13" fontWeight="700" x="0" y={y + 4}>
                  Bs {label.toLocaleString('es-BO')}
                </text>
              </g>
            )
          })}
          <path d={areaPath} fill="url(#salesArea)" />
          <path d={linePath} fill="none" stroke="#d85d2f" strokeWidth="4" />
          {points.map((point) => (
            <circle key={`${point.date}-${point.value}`} cx={point.x} cy={point.y} fill="#fffaf2" r="5" stroke="#d85d2f" strokeWidth="4" />
          ))}
          {labelIndexes.map((pointIndex) => {
            const point = points[pointIndex]
            return (
              <text key={`${point.date}-${pointIndex}`} fill="#6f5b49" fontSize="13" fontWeight="700" textAnchor="middle" x={point.x} y={height - 6}>
                {point.date}
              </text>
            )
          })}
        </svg>
      </div>

      <div className="mt-5 grid gap-4 border-t border-[#eadcc8] pt-4 sm:grid-cols-3">
        {summary.map((item) => (
          <div key={item.label} className="border-[#eadcc8] sm:border-r sm:last:border-r-0">
            <p className="text-sm font-bold text-[#6f5b49]">{item.label}</p>
            <p className="mt-1 text-xl font-black text-[#2f2118]">{item.value}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
