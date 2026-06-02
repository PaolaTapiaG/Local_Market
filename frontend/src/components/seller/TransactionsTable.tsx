import { PaymentStatusBadge, type PaymentStatus } from './PaymentStatusBadge'
import { SellerIcon } from './SellerIcon'
import { openPaymentDocument } from '../../utils/paymentDocuments'

export type PaymentTransaction = {
  client: string
  commission: string
  date: string
  idPago: number
  canConfirmQr: boolean
  method: 'Efectivo contra entrega' | 'QR local'
  net: string
  order: string
  reference?: string
  status: PaymentStatus
}

type TransactionsTableProps = {
  transactions: PaymentTransaction[]
  confirmingPaymentId?: number | null
  onConfirmPayment?: (idPago: number) => void
}

const methodStyles: Record<PaymentTransaction['method'], { icon: 'coins' | 'wallet'; text: string }> = {
  'Efectivo contra entrega': {
    icon: 'coins',
    text: 'text-[#c46a1d]',
  },
  'QR local': {
    icon: 'wallet',
    text: 'text-[#536b25]',
  },
}

export function TransactionsTable({
  transactions,
  confirmingPaymentId,
  onConfirmPayment,
}: TransactionsTableProps) {
  return (
    <section className="overflow-hidden rounded-[18px] border border-[#e8dccb] bg-white/95 shadow-[0_16px_36px_rgba(75,56,38,0.10)]">
      <div className="flex flex-col gap-3 border-b border-[#eadcc8] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-lg font-black text-[#2f2118]">Movimientos y transacciones</h3>
        <button className="inline-flex w-fit items-center gap-2 rounded-lg border border-[#e2cdb4] bg-white px-3 py-2 text-sm font-black text-[#4b3425]" type="button">
          <SellerIcon className="h-4 w-4" name="filter" />
          Filtros
          <SellerIcon className="h-4 w-4 rotate-90" name="chevron-right" />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-[900px] w-full border-collapse text-left">
          <thead className="bg-[#f7efe3] text-xs font-black text-[#4b3425]">
            <tr>
              <th className="px-5 py-3">Fecha ↓</th>
              <th className="px-4 py-3">Pedido</th>
              <th className="px-4 py-3">Cliente</th>
              <th className="px-4 py-3">Método de pago</th>
              <th className="px-4 py-3">Comisión</th>
              <th className="px-4 py-3">Neto</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-5 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eadcc8]">
            {transactions.map((transaction) => {
              const methodStyle = methodStyles[transaction.method]
              return (
                <tr key={transaction.idPago} className="text-sm font-semibold text-[#3f2b1f] transition hover:bg-[#fffaf2]">
                  <td className="px-5 py-4 whitespace-nowrap">{transaction.date}</td>
                  <td className="px-4 py-4 font-black">{transaction.order}</td>
                  <td className="px-4 py-4">{transaction.client}</td>
                  <td className="px-4 py-4">
                    <span className="inline-flex items-center gap-2">
                      <SellerIcon className={`h-4 w-4 ${methodStyle.text}`} name={methodStyle.icon} />
                      {transaction.method}
                    </span>
                  </td>
                  <td className="px-4 py-4">{transaction.commission}</td>
                  <td className="px-4 py-4 font-black">{transaction.net}</td>
                  <td className="px-4 py-4">
                    <PaymentStatusBadge status={transaction.status} />
                  </td>
                  <td className="px-5 py-4 text-right">
                    {transaction.canConfirmQr ? (
                      <button
                        className="rounded-lg bg-[#536b25] px-3 py-2 text-xs font-black text-white transition hover:bg-[#40531c] disabled:opacity-60"
                        type="button"
                        disabled={confirmingPaymentId === transaction.idPago}
                        onClick={() => onConfirmPayment?.(transaction.idPago)}
                      >
                        {confirmingPaymentId === transaction.idPago ? 'Confirmando...' : 'Confirmar QR'}
                      </button>
                    ) : (
                      <div className="flex justify-end gap-2">
                        <button
                          className="rounded-lg border border-[#d7ddac] px-3 py-2 text-xs font-black text-[#53602f] transition hover:bg-[#f4f7e8] disabled:opacity-50"
                          disabled={!transaction.reference}
                          onClick={() => openPaymentDocument(transaction.reference, 'comprobante')}
                          type="button"
                        >
                          Comprobante
                        </button>
                        <button
                          className="rounded-lg border border-[#cf5a2f] px-3 py-2 text-xs font-black text-[#cf5a2f] transition hover:bg-[#fff0e8] disabled:opacity-50"
                          disabled={!transaction.reference}
                          onClick={() => openPaymentDocument(transaction.reference, 'factura')}
                          type="button"
                        >
                          Factura
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 border-t border-[#eadcc8] px-5 py-4 text-sm font-bold text-[#5f4c3a] sm:flex-row sm:items-center sm:justify-between">
        <span>Mostrando {transactions.length} transacciones registradas</span>
      </div>
    </section>
  )
}
