import { useState, type ReactNode } from 'react'
import {
  EarningsChart,
  PaymentMethodsChart,
  PaymentMetricCard,
  SellerIcon,
  SellerPanelShell,
  SellerQrPaymentCard,
  SettlementDetailPanel,
  TransactionsTable,
  type SellerPanelView,
} from '../components/seller'
import { useSellerData } from '../hooks/useSellerData'
import { confirmarPagoQrVendedor, guardarQrPagoVendedor, subirImagenQrPagoVendedor } from '../services/api'
import type { AuthUser } from '../types/portal'
import {
  buildEarningsChart,
  buildPaymentMethods,
  buildPaymentMetrics,
  buildSettlementDetail,
  buildTransactions,
} from './sellerPaymentsMappers'

type SellerPaymentsViewProps = {
  user: AuthUser
  onLogout: () => void
  onNavigate: (view: SellerPanelView) => void
}

export function SellerPaymentsView({ user, onLogout, onNavigate }: SellerPaymentsViewProps) {
  const sellerData = useSellerData(user)
  const { data, payments, orderRecords, sellerInfo, loading, error, reload, notificationsCount, messagesCount } = sellerData
  const [confirmingPaymentId, setConfirmingPaymentId] = useState<number | null>(null)
  const [savingQr, setSavingQr] = useState(false)
  const [notice, setNotice] = useState('')
  const [qrMessage, setQrMessage] = useState('')

  async function confirmPayment(idPago: number) {
    setConfirmingPaymentId(idPago)
    setNotice('')
    try {
      const result = await confirmarPagoQrVendedor({
        idPago,
        idUsuario: user.idUsuario,
        observacion: 'Confirmado desde el panel del vendedor.',
      })
      setNotice(result.mensaje)
      await reload()
    } catch (currentError) {
      setNotice(currentError instanceof Error ? currentError.message : 'No se pudo confirmar el pago QR.')
    } finally {
      setConfirmingPaymentId(null)
    }
  }

  async function uploadSellerQr(file: File) {
    if (!sellerInfo) {
      throw new Error('No se encontro la tienda del vendedor.')
    }

    setSavingQr(true)
    setQrMessage('')
    try {
      const upload = await subirImagenQrPagoVendedor(file)
      await guardarQrPagoVendedor({
        idUsuario: user.idUsuario,
        idTienda: sellerInfo.idTienda,
        qrPagoUrl: upload.urlImagen,
      })
      setQrMessage('QR guardado para tus proximos pagos.')
      await reload()
    } finally {
      setSavingQr(false)
    }
  }

  if (loading) {
    return (
      <PaymentsShell messagesCount={messagesCount} notificationsCount={notificationsCount} onLogout={onLogout} onNavigate={onNavigate}>
        <PanelMessage text="Cargando informacion de pagos..." />
      </PaymentsShell>
    )
  }

  if (error || !data) {
    return (
      <PaymentsShell messagesCount={messagesCount} notificationsCount={notificationsCount} onLogout={onLogout} onNavigate={onNavigate}>
        <PanelMessage error text={`Error al cargar pagos: ${error ?? 'No hay conexion con PostgreSQL.'}`} />
      </PaymentsShell>
    )
  }

  const paymentMetrics = buildPaymentMetrics(payments)
  const earningsChart = buildEarningsChart(payments)
  const paymentMethods = buildPaymentMethods(data, payments)
  const paymentTransactions = buildTransactions(data, payments, orderRecords)
  const totalAmount = payments.reduce((sum, payment) => sum + payment.monto, 0)
  const platformCommission = Math.round(totalAmount * 0.05 * 100) / 100
  const settlementDetail = buildSettlementDetail(user, payments, totalAmount, platformCommission)

  return (
    <PaymentsShell messagesCount={messagesCount} notificationsCount={notificationsCount} onLogout={onLogout} onNavigate={onNavigate}>
      <main className="px-5 py-6 xl:px-8">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-4xl font-black tracking-tight text-[#2f2118]">Pagos y ganancias</h1>
            <p className="mt-2 text-base font-medium text-[#5f4c3a]">
              Consulta ingresos reales de tus pedidos, pagos QR y efectivo.
            </p>
          </div>
          <button className="inline-flex w-fit items-center gap-3 rounded-xl border border-[#e2cdb4] bg-white/95 px-5 py-3 font-black text-[#4b3425] shadow-sm transition hover:bg-[#fffaf2]" type="button">
            <SellerIcon className="h-5 w-5" name="calendar" />
            PostgreSQL
          </button>
        </div>

        <section className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {paymentMetrics.map((metric) => <PaymentMetricCard key={metric.label} {...metric} />)}
        </section>
        {notice ? <Notice text={notice} /> : null}

        <section className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 space-y-5">
            <SellerQrPaymentCard
              qrUrl={sellerInfo?.qrPagoUrl}
              saving={savingQr}
              message={qrMessage}
              onUpload={uploadSellerQr}
            />
            <div className="grid gap-5 2xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.75fr)]">
              <EarningsChart points={earningsChart.points} summary={earningsChart.summary} />
              <PaymentMethodsChart methods={paymentMethods} total={settlementDetail.summary[0].value} />
            </div>
            <TransactionsTable
              transactions={paymentTransactions}
              confirmingPaymentId={confirmingPaymentId}
              onConfirmPayment={confirmPayment}
            />
          </div>
          <SettlementDetailPanel detail={settlementDetail} />
        </section>
      </main>
    </PaymentsShell>
  )
}

function PaymentsShell({
  children,
  messagesCount,
  notificationsCount,
  onLogout,
  onNavigate,
}: {
  children: ReactNode
  messagesCount: number
  notificationsCount: number
  onLogout: () => void
  onNavigate: (view: SellerPanelView) => void
}) {
  return (
    <SellerPanelShell
      activeView="pagos"
      messagesCount={messagesCount}
      notificationsCount={notificationsCount}
      onLogout={onLogout}
      onNavigate={onNavigate}
    >
      {children}
    </SellerPanelShell>
  )
}

function PanelMessage({ error = false, text }: { error?: boolean; text: string }) {
  return (
    <main className="px-5 py-6 xl:px-8">
      <div className={`text-center ${error ? 'text-red-500' : 'text-gray-500'}`}>{text}</div>
    </main>
  )
}

function Notice({ text }: { text: string }) {
  return (
    <div className="mb-5 rounded-xl border border-[#d7ddac] bg-[#f4f7e8] px-5 py-3 text-sm font-black text-[#52682b]">
      {text}
    </div>
  )
}
