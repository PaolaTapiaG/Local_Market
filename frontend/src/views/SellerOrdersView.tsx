import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  OrderDetailPanel,
  OrderSummaryCard,
  OrdersTable,
  SellerIcon,
  SellerPanelShell,
  type SellerOrderStatusCode,
  type SellerPanelView,
} from '../components/seller'
import { useSellerData } from '../hooks/useSellerData'
import { actualizarEstadoPedidoVendedor } from '../services/api'
import type { AuthUser } from '../types/portal'
import { buildOrderDetail, buildOrderSummaries, buildSellerOrders } from './sellerOrdersMappers'

type SellerOrdersViewProps = {
  user: AuthUser
  onLogout: () => void
  onNavigate: (view: SellerPanelView) => void
}

export function SellerOrdersView({ user, onLogout, onNavigate }: SellerOrdersViewProps) {
  const { data, orders, loading, error, reload, notificationsCount, messagesCount } = useSellerData(user)
  const [selectedOrderId, setSelectedOrderId] = useState('')
  const [updatingStatus, setUpdatingStatus] = useState<SellerOrderStatusCode | null>(null)
  const [notice, setNotice] = useState('')
  const sellerOrders = useMemo(() => (data ? buildSellerOrders(data, orders) : []), [data, orders])

  useEffect(() => {
    if (selectedOrderId && sellerOrders.some((order) => order.id === selectedOrderId)) {
      return
    }

    const storedOrderId = Number(window.sessionStorage.getItem('marketplace_selected_seller_order'))
    const selectedOrder = sellerOrders.find((order) => order.storeOrderId === storedOrderId)
    if (selectedOrder) {
      window.sessionStorage.removeItem('marketplace_selected_seller_order')
      setSelectedOrderId(selectedOrder.id)
      return
    }

    if (sellerOrders[0]) {
      setSelectedOrderId(sellerOrders[0].id)
    }
  }, [selectedOrderId, sellerOrders])

  if (loading) {
    return (
      <OrdersShell messagesCount={messagesCount} notificationsCount={notificationsCount} onLogout={onLogout} onNavigate={onNavigate}>
        <LoadingMessage text="Cargando pedidos..." />
      </OrdersShell>
    )
  }

  if (error || !data) {
    return (
      <OrdersShell messagesCount={messagesCount} notificationsCount={notificationsCount} onLogout={onLogout} onNavigate={onNavigate}>
        <LoadingMessage error text={`Error al cargar pedidos: ${error ?? 'No hay conexion con PostgreSQL.'}`} />
      </OrdersShell>
    )
  }

  const selectedId = selectedOrderId || sellerOrders[0]?.id || ''
  const orderSummaries = buildOrderSummaries(orders)
  const selectedOrderDetail = sellerOrders.length > 0
    ? buildOrderDetail(data, orders, selectedId)
    : null

  async function updateSelectedOrderStatus(status: SellerOrderStatusCode) {
    if (!selectedOrderDetail) {
      return
    }

    setUpdatingStatus(status)
    setNotice('')
    try {
      const result = await actualizarEstadoPedidoVendedor(selectedOrderDetail.storeOrderId, {
        idUsuario: user.idUsuario,
        estadoTienda: status,
      })
      setNotice(result.mensaje)
      await reload()
    } catch (currentError) {
      setNotice(currentError instanceof Error ? currentError.message : 'No se pudo actualizar el pedido.')
    } finally {
      setUpdatingStatus(null)
    }
  }

  return (
    <OrdersShell messagesCount={messagesCount} notificationsCount={notificationsCount} onLogout={onLogout} onNavigate={onNavigate}>
      <main className="px-5 py-6 xl:px-8">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-4xl font-black tracking-tight text-[#2f2118]">Pedidos</h1>
            <p className="mt-2 text-base font-medium text-[#5f4c3a]">
              Gestiona pedidos reales creados por compradores desde PostgreSQL.
            </p>
          </div>
          <button className="inline-flex w-fit items-center gap-3 rounded-xl border border-[#e2cdb4] bg-white/95 px-5 py-3 font-black text-[#4b3425] shadow-sm transition hover:bg-[#fffaf2]" type="button">
            <SellerIcon className="h-5 w-5" name="filter" />
            Todos los estados
          </button>
        </div>

        <section className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {orderSummaries.map((summary) => <OrderSummaryCard key={summary.label} summary={summary} />)}
        </section>
        {notice ? <Notice text={notice} /> : null}

        {sellerOrders.length === 0 ? (
          <section className="rounded-[18px] border border-[#e8dccb] bg-white/95 p-8 text-center">
            <p className="font-semibold text-[#5f4c3a]">No tienes pedidos registrados todavia.</p>
          </section>
        ) : (
          <section className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_390px]">
            <div className="min-w-0 space-y-5">
              <OrdersTable orders={sellerOrders} selectedOrderId={selectedId} onSelectOrder={setSelectedOrderId} />
            </div>
            {selectedOrderDetail ? (
              <OrderDetailPanel
                detail={selectedOrderDetail}
                updatingStatus={updatingStatus}
                onUpdateStatus={updateSelectedOrderStatus}
              />
            ) : null}
          </section>
        )}
      </main>
    </OrdersShell>
  )
}

function OrdersShell({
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
      activeView="pedidos"
      messagesCount={messagesCount}
      notificationsCount={notificationsCount}
      onLogout={onLogout}
      onNavigate={onNavigate}
    >
      {children}
    </SellerPanelShell>
  )
}

function LoadingMessage({ error = false, text }: { error?: boolean; text: string }) {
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
