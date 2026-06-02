import { SellerIcon, SellerPanelShell, type SellerPanelView } from '../components/seller'
import {
  buildConversationThreadId,
  selectLocalConversationThread,
} from '../hooks/useLocalConversations'
import { useSellerData } from '../hooks/useSellerData'
import type { AuthUser, Pedido, PedidoTienda, Usuario } from '../types/portal'

type SellerCustomersViewProps = {
  user: AuthUser
  onLogout: () => void
  onNavigate: (view: SellerPanelView) => void
}

export function SellerCustomersView({ user, onLogout, onNavigate }: SellerCustomersViewProps) {
  const { customers, orders, orderRecords, loading, error } = useSellerData(user)

  if (loading) {
    return (
      <SellerPanelShell activeView="clientes" onLogout={onLogout} onNavigate={onNavigate}>
        <div className="flex items-center justify-center py-12">
          <p className="text-[#5f4c3a]">Cargando clientes...</p>
        </div>
      </SellerPanelShell>
    )
  }

  if (error) {
    return (
      <SellerPanelShell activeView="clientes" onLogout={onLogout} onNavigate={onNavigate}>
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-red-800">Error: {error}</p>
        </div>
      </SellerPanelShell>
    )
  }

  return (
    <SellerPanelShell activeView="clientes" onLogout={onLogout} onNavigate={onNavigate}>
      <main className="px-5 py-6 xl:px-8">
        <div className="mb-6">
          <h1 className="text-4xl font-black tracking-tight text-[#2f2118]">Clientes</h1>
          <p className="mt-2 text-base font-medium text-[#5f4c3a]">
            Administra y visualiza la información de tus clientes.
          </p>
        </div>

        <section className="overflow-hidden rounded-[18px] border border-[#e8dccb] bg-white/95 shadow-[0_16px_36px_rgba(75,56,38,0.10)]">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#e8dccb] bg-[#f5f0e8]">
                  <th className="px-6 py-4 text-left font-black text-[#4b3425]">Nombre</th>
                  <th className="px-6 py-4 text-left font-black text-[#4b3425]">Email</th>
                  <th className="px-6 py-4 text-left font-black text-[#4b3425]">Teléfono</th>
                  <th className="px-6 py-4 text-left font-black text-[#4b3425]">Compras</th>
                  <th className="px-6 py-4 text-left font-black text-[#4b3425]">Acción</th>
                </tr>
              </thead>
              <tbody>
                {customers && customers.length > 0 ? (
                  customers.map((customer) => (
                    <tr
                      key={customer.idUsuario}
                      className="border-b border-[#e8dccb] transition hover:bg-[#fffaf2]"
                    >
                      <td className="px-6 py-4 font-semibold text-[#2f2118]">
                        {customer.nombres} {customer.apellidos}
                      </td>
                      <td className="px-6 py-4 text-[#5f4c3a]">{customer.email}</td>
                      <td className="px-6 py-4 text-[#5f4c3a]">{customer.telefono || 'N/A'}</td>
                      <td className="px-6 py-4">
                        <span className="inline-block rounded-full bg-[#eef5e8] px-3 py-1 text-sm font-black text-[#315a2e]">
                          {orderRecords.filter((order) => order.idUsuario === customer.idUsuario).length}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          className="inline-flex items-center gap-2 rounded-lg bg-[#f5e8d8] px-3 py-2 text-sm font-black text-[#4b3425] transition hover:bg-[#e8dccb]"
                          type="button"
                          onClick={() => contactCustomer(customer, orderRecords, orders, onNavigate)}
                        >
                          <SellerIcon name="message" className="h-4 w-4" />
                          Contactar
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-[#5f4c3a]">
                      No hay clientes registrados
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </SellerPanelShell>
  )
}

function contactCustomer(
  customer: Usuario,
  orderRecords: Pedido[],
  storeOrders: PedidoTienda[],
  onNavigate: (view: SellerPanelView) => void,
) {
  const order = orderRecords.find((item) => item.idUsuario === customer.idUsuario)
  const storeOrder = order
    ? storeOrders.find((item) => item.idPedido === order.idPedido)
    : undefined

  if (storeOrder) {
    selectLocalConversationThread(buildConversationThreadId(storeOrder.idPedidoTienda))
    onNavigate('mensajes')
    return
  }

  openExternalContact(customer)
}

function openExternalContact(customer: Usuario) {
  const phone = customer.telefono?.replace(/\D/g, '')
  if (phone) {
    window.open(`https://wa.me/591${phone}`, '_blank', 'noopener,noreferrer')
    return
  }

  window.location.href = `mailto:${customer.email}`
}
