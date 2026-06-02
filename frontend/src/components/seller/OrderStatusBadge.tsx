export type OrderStatus =
  | 'En camino'
  | 'En preparacion'
  | 'Entregado'
  | 'Enviado'
  | 'Listo para envio'
  | 'Pendiente'

type OrderStatusBadgeProps = {
  status: OrderStatus
}

const statusStyles: Record<OrderStatus, string> = {
  'En camino': 'bg-[#efe4f5] text-[#7b4b8f]',
  'En preparacion': 'bg-[#e7f0fb] text-[#315b8b]',
  Entregado: 'bg-[#e7efd8] text-[#4f6927]',
  Enviado: 'bg-[#f1e7f4] text-[#74508b]',
  'Listo para envio': 'bg-[#e5eef9] text-[#386188]',
  Pendiente: 'bg-[#fff0c9] text-[#966016]',
}

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-black ${statusStyles[status]}`}>
      <span className="h-2 w-2 rounded-full bg-current" />
      {status}
    </span>
  )
}
