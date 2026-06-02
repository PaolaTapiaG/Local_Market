import type { PedidoTienda } from '../types/portal'
import type { RecentOrder } from '../components/seller'
import { formatMoney } from '../utils/formatters'

export function formatBs(value: number) {
  return `Bs ${formatMoney(value)}`
}

export function formatShortDate(value?: string) {
  if (!value) {
    return 'Sin fecha'
  }

  return new Intl.DateTimeFormat('es-BO', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(value))
}

export function formatShortDateTime(value?: string) {
  if (!value) {
    return 'Sin fecha'
  }

  return new Intl.DateTimeFormat('es-BO', {
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

export function mapStoreOrderStatus(status: PedidoTienda['estadoTienda']): RecentOrder['status'] {
  if (status === 'EN_PREPARACION' || status === 'LISTO') {
    return 'En preparacion'
  }

  if (status === 'EN_CAMINO') {
    return 'Enviado'
  }

  return status === 'ENTREGADO' ? 'Entregado' : 'Pendiente'
}
