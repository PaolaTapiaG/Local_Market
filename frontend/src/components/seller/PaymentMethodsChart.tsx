import { buildCircularSegments } from '../../utils/circularChart'

export type PaymentMethodSlice = {
  amount: string
  color: string
  label: string
  percent: number
}

type PaymentMethodsChartProps = {
  methods: PaymentMethodSlice[]
  total: string
}

export function PaymentMethodsChart({ methods, total }: PaymentMethodsChartProps) {
  const radius = 48
  const circumference = 2 * Math.PI * radius
  const segments = buildCircularSegments(methods, circumference, (method) => method.percent)

  return (
    <section className="rounded-[18px] border border-[#e8dccb] bg-white/95 p-5 shadow-[0_16px_36px_rgba(75,56,38,0.10)]">
      <h3 className="mb-5 text-lg font-black text-[#2f2118]">Ingresos por método de pago</h3>

      <div className="grid items-center gap-5 sm:grid-cols-[160px_1fr]">
        <svg className="mx-auto h-40 w-40 -rotate-90" viewBox="0 0 150 150" role="img" aria-label="Ingresos por método de pago">
          <circle cx="75" cy="75" fill="none" r={radius} stroke="#efe3d2" strokeWidth="32" />
          {segments.map((segment) => (
            <circle
              key={segment.key}
              cx="75"
              cy="75"
              fill="none"
              r={radius}
              stroke={segment.item.color}
              strokeDasharray={`${segment.dash} ${segment.gap}`}
              strokeDashoffset={-segment.offset}
              strokeWidth="32"
            />
          ))}
          <circle cx="75" cy="75" fill="#fffaf2" r="30" />
        </svg>

        <div className="space-y-4">
          {segments.map((segment) => (
            <div key={segment.key} className="grid gap-1 text-sm text-[#4b3425]">
              <div className="flex items-center justify-between gap-3 font-black">
                <span className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: segment.item.color }} />
                  {segment.item.label}
                </span>
                <span>{segment.percent}%</span>
              </div>
              <p className="pl-5 font-bold text-[#6f5b49]">{segment.item.amount}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[#eadcc8] pt-4 font-black text-[#2f2118]">
        <span>Total</span>
        <span>{total}</span>
      </div>
    </section>
  )
}
