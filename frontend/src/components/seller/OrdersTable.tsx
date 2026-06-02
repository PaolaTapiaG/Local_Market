import { OrderStatusBadge, type OrderStatus } from './OrderStatusBadge'
import { SellerIcon } from './SellerIcon'

export type SellerOrder = {
  client: string
  email: string
  delivery: string
  date: string
  id: string
  productImages: string[]
  products: string
  status: OrderStatus
  storeOrderId: number
  total: string
}

type OrdersTableProps = {
  orders: SellerOrder[]
  selectedOrderId: string
  onSelectOrder: (orderId: string) => void
}

export function OrdersTable({ orders, selectedOrderId, onSelectOrder }: OrdersTableProps) {
  return (
    <section className="min-w-0 overflow-hidden rounded-[18px] border border-[#e8dccb] bg-white/95 shadow-[0_16px_36px_rgba(75,56,38,0.10)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-[#f7eddc] text-xs font-black uppercase text-[#5d4635]">
              <th className="px-4 py-4">Pedido</th>
              <th className="px-4 py-4">Cliente</th>
              <th className="px-4 py-4">Productos</th>
              <th className="px-4 py-4">Total</th>
              <th className="px-4 py-4">Fecha</th>
              <th className="px-4 py-4">Estado</th>
              <th className="px-4 py-4">Entrega</th>
              <th className="px-4 py-4">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const selected = order.id === selectedOrderId
              return (
                <tr
                  key={order.id}
                  className={[
                    'border-b border-[#eadcc8] text-[#3f2b1f] transition last:border-b-0',
                    selected ? 'bg-[#fff5e6] outline outline-2 -outline-offset-2 outline-[#e7a64e]' : 'hover:bg-[#fffaf2]',
                  ].join(' ')}
                >
                  <td className="px-4 py-4">
                    <button className="font-black text-[#2f2118]" onClick={() => onSelectOrder(order.id)} type="button">
                      {order.id}
                    </button>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-black text-[#2f2118]">{order.client}</p>
                    <p className="mt-1 text-xs font-semibold text-[#7a6653]">{order.email}</p>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex -space-x-2">
                        {order.productImages.slice(0, 3).map((image, index) => (
                          <img
                            key={`${order.id}-${image}-${index}`}
                            alt=""
                            className="h-9 w-9 rounded-lg border-2 border-white bg-[#f7eddc] object-cover shadow-sm"
                            src={image}
                          />
                        ))}
                      </div>
                      <span className="font-bold">{order.products}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4 font-black">{order.total}</td>
                  <td className="px-4 py-4 font-semibold">{order.date}</td>
                  <td className="px-4 py-4">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="px-4 py-4 font-semibold">{order.delivery}</td>
                  <td className="px-4 py-4">
                    <button
                      aria-label={`Acciones para ${order.id}`}
                      className="grid h-9 w-9 place-items-center rounded-lg text-[#4b3425] transition hover:bg-[#fbf1e5]"
                      type="button"
                      onClick={() => onSelectOrder(order.id)}
                    >
                      <SellerIcon className="h-5 w-5" name="more" />
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 border-t border-[#eadcc8] px-5 py-4 text-sm font-bold text-[#5f4c3a] sm:flex-row sm:items-center sm:justify-between">
        <span>Mostrando {orders.length} pedidos registrados</span>
      </div>
    </section>
  )
}
