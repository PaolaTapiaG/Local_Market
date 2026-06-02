export type PaymentStatus = 'En revisión' | 'Liquidado' | 'Pendiente'

type PaymentStatusBadgeProps = {
  status: PaymentStatus
}

const statusStyles: Record<PaymentStatus, string> = {
  'En revisión': 'bg-[#dfe9f6] text-[#355e84]',
  Liquidado: 'bg-[#e7edcf] text-[#536b25]',
  Pendiente: 'bg-[#fff0c8] text-[#94630f]',
}

export function PaymentStatusBadge({ status }: PaymentStatusBadgeProps) {
  return (
    <span className={`inline-flex rounded-lg px-3 py-1 text-xs font-black ${statusStyles[status]}`}>
      {status}
    </span>
  )
}
