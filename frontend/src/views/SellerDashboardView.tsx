import {
  BestProductsCard,
  CategoryChart,
  MetricCard,
  QuickActionsCard,
  RecentOrdersTable,
  SalesChart,
  SellerIcon,
  SellerPanelShell,
  StoreInsightCard,
  type QuickAction,
  type SellerPanelView,
} from '../components/seller'
import type { AuthUser, PortalResumen } from '../types/portal'
import { formatBs } from './sellerDashboardFormat'
import { buildSellerSummary } from './sellerDashboardSummary'

type SellerDashboardViewProps = {
  data: PortalResumen | null
  user: AuthUser
  backendUnavailable: boolean
  onLogout: () => void
  onNavigate: (view: SellerPanelView) => void
  onReload: () => Promise<void>
}

export function SellerDashboardView({
  data,
  backendUnavailable,
  onLogout,
  onNavigate,
  onReload,
  user,
}: SellerDashboardViewProps) {
  const sellerName = `${user.nombres} ${user.apellidos ?? ''}`.trim() || 'Vendedor'

  function handleSearch(query: string) {
    onNavigate(resolveSellerSearchView(query))
  }

  if (!data) {
    return (
      <SellerPanelShell activeView="resumen" onLogout={onLogout} onNavigate={onNavigate} onSearch={handleSearch} sellerName={sellerName}>
        <main className="px-5 py-6 xl:px-8">
          <div className="flex items-center justify-center py-12">
            <p className="text-lg font-semibold text-[#5f4c3a]">Cargando datos de la tienda...</p>
          </div>
        </main>
      </SellerPanelShell>
    )
  }

  const summary = buildSellerSummary(data, user)

  function openRecentOrder(storeOrderId: number) {
    window.sessionStorage.setItem('marketplace_selected_seller_order', String(storeOrderId))
    onNavigate('pedidos')
  }

  function runQuickAction(action: QuickAction) {
    if (action.label === 'Nuevo producto') {
      window.sessionStorage.setItem('marketplace_products_action', 'new')
    }
    onNavigate(action.view)
  }

  return (
    <SellerPanelShell
      activeView="resumen"
      messagesCount={summary.messagesCount}
      notificationsCount={summary.notificationsCount}
      onLogout={onLogout}
      onNavigate={onNavigate}
      onSearch={handleSearch}
      sellerName={sellerName}
    >
      <main className="px-5 py-6 xl:px-8">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-4xl font-black tracking-tight text-[#2f2118]">Resumen</h1>
            <p className="mt-2 text-base font-medium text-[#5f4c3a]">
              Gestiona tu tienda y revisa el rendimiento de tus ventas.
            </p>
          </div>
          <button
            className="inline-flex w-fit items-center gap-3 rounded-lg border border-[#e1cdb7] bg-white/90 px-4 py-3 text-sm font-black text-[#4b3425] shadow-sm transition hover:bg-[#fffaf2]"
            type="button"
            onClick={() => void onReload()}
          >
            <SellerIcon className="h-5 w-5 text-[#7a3d22]" name="calendar" />
            {backendUnavailable ? 'Reconectar PostgreSQL' : 'Actualizar datos'}
            <SellerIcon className="h-4 w-4 rotate-90" name="chevron-right" />
          </button>
        </div>

        {backendUnavailable ? (
          <div className="mb-5 rounded-xl border border-[#e7c6b2] bg-[#fff3eb] px-5 py-3 text-sm font-black text-[#984826]">
            No hay conexion activa con la API. Revisa que exista solo un backend encendido en el puerto 5169.
          </div>
        ) : null}

        <section className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {summary.metrics.map((metric) => (
            <MetricCard key={metric.label} {...metric} />
          ))}
        </section>

        <section className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.38fr)_minmax(300px,0.8fr)_minmax(260px,0.55fr)]">
          <SalesChart data={summary.salesData} summary={summary.salesSummary} />
          <CategoryChart categories={summary.categorySales} total={formatBs(summary.totalSales)} />
          <QuickActionsCard actions={summary.quickActions} onAction={runQuickAction} />
          <RecentOrdersTable
            orders={summary.recentOrders}
            onViewAll={() => onNavigate('pedidos')}
            onViewOrder={(order) => openRecentOrder(order.storeOrderId)}
          />
          <BestProductsCard products={summary.bestProducts} />
          <div className="grid gap-5">
            {summary.storeInsights.map((insight) => (
              <StoreInsightCard key={insight.title} insight={insight} />
            ))}
          </div>
        </section>
      </main>
    </SellerPanelShell>
  )
}

function resolveSellerSearchView(query: string): SellerPanelView {
  const normalized = query.toLowerCase()

  if (normalized.includes('pedido') || normalized.includes('entrega')) {
    return 'pedidos'
  }

  if (normalized.includes('cliente') || normalized.includes('comprador')) {
    return 'clientes'
  }

  if (normalized.includes('pago') || normalized.includes('comprobante')) {
    return 'pagos'
  }

  if (normalized.includes('mensaje') || normalized.includes('contact')) {
    return 'mensajes'
  }

  if (normalized.includes('ubic') || normalized.includes('mapa')) {
    return 'ubicacion'
  }

  return 'productos'
}
