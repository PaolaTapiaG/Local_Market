import { SellerIcon } from './SellerIcon'

export type RecentOrderStatus = 'En preparacion' | 'Entregado' | 'Enviado' | 'Pendiente'

export type RecentOrder = {
  client: string
  date: string
  id: string
  orderId: number
  status: RecentOrderStatus
  storeOrderId: number
  total: string
}

const statusStyles: Record<RecentOrderStatus, string> = {
  'En preparacion': 'bg-[#edf1d5] text-[#53602f] border-[#d7ddac]',
  Entregado: 'bg-[#e7efd8] text-[#4f6927] border-[#cfdeb7]',
  Enviado: 'bg-[#f7e4d8] text-[#984826] border-[#e7c6b2]',
  Pendiente: 'bg-[#fff0c9] text-[#966016] border-[#f3d996]',
}

type RecentOrdersTableProps = {
  orders: RecentOrder[]
  onViewAll: () => void
  onViewOrder: (order: RecentOrder) => void
}

export function RecentOrdersTable({ orders, onViewAll, onViewOrder }: RecentOrdersTableProps) {
  return (
    <section className="min-w-0 rounded-[18px] border border-[#e8dccb] bg-white/95 p-5 shadow-[0_16px_36px_rgba(75,56,38,0.10)]">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <SellerIcon className="h-5 w-5 text-[#7a3d22]" name="orders" />
          <h3 className="text-lg font-black text-[#2f2118]">Pedidos recientes</h3>
        </div>
        <button className="inline-flex items-center gap-1 text-sm font-black text-[#cf5a2f]" type="button" onClick={onViewAll}>
          Ver todos
          <SellerIcon className="h-4 w-4" name="chevron-right" />
        </button>
      </div>

      {orders.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[#e3d0ba] bg-[#fffaf2] px-4 py-6 text-sm font-bold text-[#6f5b49]">
          Aun no hay pedidos para mostrar.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="rounded-lg bg-[#f7eddc] text-xs font-black uppercase text-[#5d4635]">
                <th className="rounded-l-lg px-4 py-3">Pedido</th>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Estado</th>
                <th className="rounded-r-lg px-4 py-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.storeOrderId} className="border-b border-[#eadcc8] text-[#3f2b1f]">
                  <td className="px-4 py-4 font-bold">{order.id}</td>
                  <td className="px-4 py-4">{order.date}</td>
                  <td className="px-4 py-4">{order.client}</td>
                  <td className="px-4 py-4 font-bold">{order.total}</td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex items-center rounded-lg border px-3 py-1 text-xs font-black ${statusStyles[order.status]}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <button className="rounded-lg border border-[#e3d0ba] px-3 py-2 text-xs font-black text-[#4b3425] transition hover:bg-[#fbf1e5]" type="button" onClick={() => onViewOrder(order)}>
                        Ver
                      </button>
                      <button aria-label={`Abrir pedido ${order.id}`} className="grid h-8 w-8 place-items-center rounded-lg text-[#4b3425] transition hover:bg-[#fbf1e5]" type="button" onClick={() => onViewOrder(order)}>
                        <SellerIcon className="h-4 w-4" name="more" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
