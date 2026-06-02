import { SellerIcon } from './SellerIcon'

export type StockAlert = 'Agotado' | 'Stock bajo'

type StockBadgeProps = {
  alert?: StockAlert
}

const alertStyles: Record<StockAlert, string> = {
  Agotado: 'text-[#c94b22]',
  'Stock bajo': 'text-[#c96c18]',
}

export function StockBadge({ alert }: StockBadgeProps) {
  if (!alert) {
    return null
  }

  return (
    <span className={`mt-1 inline-flex items-center gap-1 text-xs font-black ${alertStyles[alert]}`}>
      <SellerIcon className="h-3.5 w-3.5 fill-current" name="warning" />
      {alert}
    </span>
  )
}
