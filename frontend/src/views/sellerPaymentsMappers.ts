import type {
  EarningsPoint,
  EarningsSummaryItem,
  PaymentMethodSlice,
  PaymentMetric,
  PaymentStatus,
  PaymentTransaction,
  SettlementDetail,
} from '../components/seller'
import type { AuthUser, Pago, Pedido, PortalResumen } from '../types/portal'
import { formatMoney } from '../utils/formatters'

export function buildPaymentMetrics(payments: Pago[]): PaymentMetric[] {
  const total = payments.reduce((sum, payment) => sum + payment.monto, 0)
  const approved = payments.filter((payment) => payment.estadoPago === 'APROBADO').length
  const pending = payments.filter((payment) => payment.estadoPago === 'PENDIENTE').length
  const average = payments.length > 0 ? total / payments.length : 0
  return [
    {
      label: 'Ingresos registrados',
      tone: 'olive',
      icon: 'coins',
      value: formatBs(total),
      helper: 'Suma de pagos de tus pedidos',
    },
    {
      label: 'Pagos aprobados',
      tone: 'green',
      icon: 'wallet',
      value: String(approved),
      helper: 'Confirmados en PostgreSQL',
    },
    {
      label: 'Pagos pendientes',
      tone: 'orange',
      icon: 'warning',
      value: String(pending),
      helper: 'QR o efectivo por confirmar',
    },
    {
      label: 'Promedio por pago',
      tone: 'blue',
      icon: 'chart',
      value: formatBs(average),
      helper: 'Calculado desde pagos reales',
    },
  ]
}

export function buildEarningsChart(payments: Pago[]): { points: EarningsPoint[]; summary: EarningsSummaryItem[] } {
  const dailyTotals = new Map<string, number>()
  payments.forEach((payment) => {
    const date = formatShortDate(payment.fechaGenerado)
    dailyTotals.set(date, (dailyTotals.get(date) ?? 0) + payment.monto)
  })
  const points = dailyTotals.size > 0
    ? Array.from(dailyTotals.entries()).map(([label, value]) => ({ label, value }))
    : [{ label: 'Sin pagos', value: 0 }]
  const total = points.reduce((sum, point) => sum + point.value, 0)
  const approvedTotal = payments
    .filter((payment) => payment.estadoPago === 'APROBADO')
    .reduce((sum, payment) => sum + payment.monto, 0)

  return {
    points,
    summary: [
      { label: 'Total periodo', value: formatBs(total) },
      { label: 'Aprobado', value: formatBs(approvedTotal) },
      { label: 'Pendiente', value: formatBs(total - approvedTotal) },
      { label: 'Transacciones', value: String(payments.length) },
    ],
  }
}

export function buildPaymentMethods(data: PortalResumen, payments: Pago[]): PaymentMethodSlice[] {
  const total = payments.reduce((sum, payment) => sum + payment.monto, 0)
  const totalsByMethod = new Map<string, number>()
  payments.forEach((payment) => {
    const method = data.metodosPago.find((item) => item.idMetodoPago === payment.idMetodoPago)
    const label = normalizePaymentMethod(method?.nombreMetodo)
    totalsByMethod.set(label, (totalsByMethod.get(label) ?? 0) + payment.monto)
  })
  if (totalsByMethod.size === 0) {
    return [{ amount: formatBs(0), color: '#b9b2a4', label: 'Sin pagos', percent: 100 }]
  }

  const colors = ['#536b25', '#cf5a2f', '#315b8b']
  return Array.from(totalsByMethod.entries()).map(([label, amount], index) => ({
    amount: formatBs(amount),
    color: colors[index] ?? '#b9b2a4',
    label,
    percent: total > 0 ? Math.round((amount / total) * 100) : 0,
  }))
}

export function buildTransactions(
  data: PortalResumen,
  payments: Pago[],
  orderRecords: Pedido[],
): PaymentTransaction[] {
  return payments.map((payment) => {
    const order = orderRecords.find((item) => item.idPedido === payment.idPedido)
    const customer = data.usuarios.find((item) => item.idUsuario === order?.idUsuario)
    const method = data.metodosPago.find((item) => item.idMetodoPago === payment.idMetodoPago)
    const commission = Math.round(payment.monto * 0.05 * 100) / 100
    return {
      client: customer ? `${customer.nombres} ${customer.apellidos ?? ''}`.trim() : 'Cliente no registrado',
      commission: formatBs(commission),
      date: formatShortDateTime(payment.fechaGenerado),
      idPago: payment.idPago,
      canConfirmQr: normalizePaymentMethod(method?.nombreMetodo) === 'QR local' && payment.estadoPago === 'PENDIENTE',
      method: normalizePaymentMethod(method?.nombreMetodo),
      net: formatBs(payment.monto - commission),
      order: `#ML-${String(payment.idPedido).padStart(5, '0')}`,
      reference: payment.referenciaPago,
      status: mapPaymentStatus(payment.estadoPago),
    }
  })
}

export function buildSettlementDetail(
  user: AuthUser,
  payments: Pago[],
  totalAmount: number,
  commission: number,
): SettlementDetail {
  const latestReference = payments.find((payment) => payment.referenciaPago)?.referenciaPago
  return {
    account: {
      bank: 'Cuenta local registrada',
      holder: `${user.nombres} ${user.apellidos ?? ''}`.trim(),
      number: 'Pendiente de registro',
      type: 'Liquidacion manual',
    },
    documentReference: latestReference,
    estimatedAmount: formatBs(totalAmount - commission),
    nextDate: 'Al confirmar pagos pendientes',
    note: 'La liquidacion se calcula solo con pagos registrados en PostgreSQL.',
    summary: [
      { label: 'Ingresos brutos', value: formatBs(totalAmount) },
      { label: 'Comision plataforma 5%', tone: 'negative', value: `- ${formatBs(commission)}` },
      { label: 'Total a liquidar', tone: 'total', value: formatBs(totalAmount - commission) },
    ],
  }
}

export function formatBs(value: number) {
  return `Bs ${formatMoney(value)}`
}

function normalizePaymentMethod(method?: string): PaymentTransaction['method'] {
  return method?.toLowerCase().includes('efectivo') ? 'Efectivo contra entrega' : 'QR local'
}

function mapPaymentStatus(status: Pago['estadoPago']): PaymentStatus {
  if (status === 'APROBADO') {
    return 'Liquidado'
  }

  if (status === 'RECHAZADO' || status === 'ANULADO') {
    return 'En revisión'
  }

  return 'Pendiente'
}

function formatShortDate(value?: string) {
  if (!value) {
    return 'Sin fecha'
  }

  return new Intl.DateTimeFormat('es-BO', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(value))
}

function formatShortDateTime(value?: string) {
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
