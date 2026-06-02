import { MiniMap } from './MiniMap'
import { OrderStatusBadge, type OrderStatus } from './OrderStatusBadge'
import { OrderTimeline, type TimelineStep } from './OrderTimeline'
import { SellerIcon } from './SellerIcon'

export type SellerOrderStatusCode =
  | 'PENDIENTE'
  | 'ACEPTADO'
  | 'EN_PREPARACION'
  | 'LISTO'
  | 'EN_CAMINO'
  | 'ENTREGADO'
  | 'CANCELADO'

export type OrderDetailProduct = {
  image: string
  name: string
  price: string
  quantity: number
}

export type OrderDetail = {
  client: {
    badge: string
    email: string
    name: string
    phone: string
  }
  createdAt: string
  deliveryAddress: string[]
  id: string
  notes: string
  products: OrderDetailProduct[]
  shipping: string
  status: OrderStatus
  statusCode: SellerOrderStatusCode
  storeOrderId: number
  subtotal: string
  timeline: TimelineStep[]
  total: string
}

type OrderDetailPanelProps = {
  detail: OrderDetail
  onUpdateStatus?: (status: SellerOrderStatusCode) => void
  updatingStatus?: SellerOrderStatusCode | null
}

export function OrderDetailPanel({ detail, onUpdateStatus, updatingStatus }: OrderDetailPanelProps) {
  const initials = detail.client.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

  return (
    <aside className="min-w-0 rounded-[18px] border border-[#e8dccb] bg-white/95 p-5 shadow-[0_16px_36px_rgba(75,56,38,0.10)] xl:sticky xl:top-28 xl:max-h-[calc(100vh-8rem)] xl:overflow-y-auto">
      <div className="mb-4 flex items-start justify-between gap-3 border-b border-[#eadcc8] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-black text-[#2f2118]">Pedido {detail.id}</h2>
            <OrderStatusBadge status={detail.status} />
          </div>
          <p className="mt-1 text-sm font-semibold text-[#7a6653]">Realizado el {detail.createdAt}</p>
        </div>
        <button aria-label="Cerrar detalle" className="grid h-9 w-9 place-items-center rounded-lg text-[#4b3425] transition hover:bg-[#fbf1e5]" type="button">
          <SellerIcon className="h-5 w-5" name="x" />
        </button>
      </div>

      <section className="border-b border-[#eadcc8] py-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-black text-[#2f2118]">Cliente</h3>
          <a className="text-sm font-black text-[#cf5a2f]" href={`mailto:${detail.client.email}`}>Contactar</a>
        </div>
        <div className="flex items-center gap-4">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[#d9a064] text-lg font-black text-[#3f2b1f]">
            {initials || 'CL'}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-black text-[#2f2118]">{detail.client.name}</p>
              <span className="rounded-full bg-[#e5ebcf] px-2.5 py-1 text-xs font-black text-[#52682b]">{detail.client.badge}</span>
            </div>
            <p className="text-sm font-semibold text-[#7a6653]">{detail.client.email}</p>
            <p className="text-sm font-black text-[#52682b]">{detail.client.phone}</p>
          </div>
        </div>
      </section>

      <section className="border-b border-[#eadcc8] py-4">
        <h3 className="mb-3 font-black text-[#2f2118]">Productos del pedido ({detail.products.length})</h3>
        <div className="space-y-3">
          {detail.products.map((product, index) => (
            <article key={`${detail.storeOrderId}-${product.name}-${index}`} className="grid grid-cols-[48px_1fr_auto_auto] items-center gap-3">
              <img alt="" className="h-12 w-12 rounded-lg border border-[#eadcc8] bg-[#f7eddc] object-cover" src={product.image} />
              <p className="font-bold text-[#2f2118]">{product.name}</p>
              <p className="text-sm font-black text-[#4b3425]">x {product.quantity}</p>
              <p className="whitespace-nowrap text-sm font-black text-[#2f2118]">{product.price}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-b border-[#eadcc8] py-4">
        <SummaryLine label="Subtotal" value={detail.subtotal} />
        <SummaryLine label="Costo de envio" value={detail.shipping} />
        <SummaryLine label="Total" value={detail.total} strong />
      </section>

      <section className="border-b border-[#eadcc8] py-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-black text-[#2f2118]">Direccion de entrega</h3>
          <span className="text-xs font-black text-[#52682b]">Pedido local</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-[1fr_190px]">
          <div className="text-sm font-semibold leading-6 text-[#4b3425]">
            {detail.deliveryAddress.map((line, index) => <p key={`${line}-${index}`}>{line}</p>)}
          </div>
          <MiniMap
            actionLabel="Abrir mapa"
            addressLines={detail.deliveryAddress}
            className="h-28"
            markerLabel="Entrega"
            title="Destino"
          />
        </div>
      </section>

      <section className="border-b border-[#eadcc8] py-4">
        <h3 className="mb-3 font-black text-[#2f2118]">Seguimiento del pedido</h3>
        <OrderTimeline steps={detail.timeline} />
      </section>

      <section className="border-b border-[#eadcc8] py-4">
        <h3 className="font-black text-[#2f2118]">Notas del cliente</h3>
        <p className="mt-2 text-sm font-semibold text-[#7a6653]">{detail.notes}</p>
      </section>

      <div className="grid gap-3 pt-4">
        <StatusAction current={detail.statusCode} label="Aceptar pedido" status="ACEPTADO" updatingStatus={updatingStatus} onUpdateStatus={onUpdateStatus} />
        <StatusAction current={detail.statusCode} icon="box" label="Preparar pedido" status="EN_PREPARACION" tone="blue" updatingStatus={updatingStatus} onUpdateStatus={onUpdateStatus} />
        <div className="grid gap-3 sm:grid-cols-2">
          <StatusAction current={detail.statusCode} label="Marcar enviado" status="EN_CAMINO" tone="outline" updatingStatus={updatingStatus} onUpdateStatus={onUpdateStatus} />
          <StatusAction current={detail.statusCode} label="Confirmar entrega" status="ENTREGADO" tone="green" updatingStatus={updatingStatus} onUpdateStatus={onUpdateStatus} />
        </div>
      </div>
    </aside>
  )
}

function StatusAction({
  current,
  icon,
  label,
  onUpdateStatus,
  status,
  tone = 'primary',
  updatingStatus,
}: {
  current: SellerOrderStatusCode
  icon?: 'box'
  label: string
  onUpdateStatus?: (status: SellerOrderStatusCode) => void
  status: SellerOrderStatusCode
  tone?: 'primary' | 'blue' | 'green' | 'outline'
  updatingStatus?: SellerOrderStatusCode | null
}) {
  const done = current === status || current === 'ENTREGADO'
  const busy = updatingStatus === status
  const className = {
    blue: 'bg-[#e7f0fb] text-[#315b8b] hover:bg-[#d7e6f7]',
    green: 'border border-[#d7ddac] bg-[#f4f7e8] text-[#52682b] hover:bg-[#edf1d5]',
    outline: 'border border-[#eadcc8] bg-[#fffaf2] text-[#4b3425] hover:bg-[#fbf1e5]',
    primary: 'bg-[#cf5a2f] text-white shadow-lg shadow-[#cf5a2f]/25 hover:bg-[#b84b27]',
  }[tone]

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-black transition disabled:cursor-not-allowed disabled:opacity-55 ${className}`}
      disabled={done || busy || !onUpdateStatus}
      onClick={() => onUpdateStatus?.(status)}
      type="button"
    >
      {icon ? <SellerIcon className="h-5 w-5" name={icon} /> : null}
      {busy ? 'Guardando...' : done ? 'Actualizado' : label}
    </button>
  )
}

function SummaryLine({ label, strong, value }: { label: string; strong?: boolean; value: string }) {
  return (
    <div className="mb-2 flex items-center justify-between last:mb-0">
      <span className={strong ? 'font-black text-[#2f2118]' : 'font-semibold text-[#7a6653]'}>{label}</span>
      <span className={strong ? 'text-lg font-black text-[#2f2118]' : 'font-black text-[#2f2118]'}>{value}</span>
    </div>
  )
}
