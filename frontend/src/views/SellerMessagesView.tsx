import { ConversationPanel } from '../components/messages/ConversationPanel'
import { SellerPanelShell, type SellerPanelView } from '../components/seller'
import {
  buildConversationThreadId,
  readSelectedConversationThread,
  useLocalConversations,
  type ConversationThread,
} from '../hooks/useLocalConversations'
import { useSellerData } from '../hooks/useSellerData'
import type { AuthUser, PortalResumen } from '../types/portal'

type SellerMessagesViewProps = {
  user: AuthUser
  onLogout: () => void
  onNavigate: (view: SellerPanelView) => void
}

export function SellerMessagesView({ user, onLogout, onNavigate }: SellerMessagesViewProps) {
  const { data, orders, loading, error, notificationsCount } = useSellerData(user)
  const threads = data ? buildSellerThreads(data, user, orders) : []
  const conversations = useLocalConversations(threads)
  const buyerMessages = conversations.messages.filter((message) => message.senderRole === 'buyer').length

  return (
    <SellerPanelShell activeView="mensajes" onLogout={onLogout} onNavigate={onNavigate} notificationsCount={notificationsCount} messagesCount={buyerMessages}>
      <main className="px-5 py-6 xl:px-8">
        <div className="mb-6">
          <h1 className="text-4xl font-black tracking-tight text-[#2f2118]">Mensajes</h1>
          <p className="mt-2 text-base font-medium text-[#5f4c3a]">
            Conversaciones con compradores agrupadas por pedido.
          </p>
        </div>

        {loading ? (
          <div className="text-center text-gray-500">Cargando mensajes...</div>
        ) : error || !data ? (
          <div className="text-center text-red-500">
            Error al cargar mensajes: {error ?? 'No hay conexion con PostgreSQL.'}
          </div>
        ) : (
          <ConversationPanel
            currentRole="seller"
            currentUserName={`${user.nombres} ${user.apellidos ?? ''}`.trim()}
            emptyText="Aun no tienes pedidos con compradores para conversar."
            preferredThreadId={readSelectedConversationThread()}
            threads={threads}
            getMessages={conversations.getThreadMessages}
            onSendMessage={conversations.sendMessage}
          />
        )}
      </main>
    </SellerPanelShell>
  )
}

function buildSellerThreads(
  data: PortalResumen,
  user: AuthUser,
  storeOrders: PortalResumen['pedidoTiendas'],
): ConversationThread[] {
  const sellerStoreIds = new Set(
    data.tiendas.filter((store) => store.idUsuario === user.idUsuario).map((store) => store.idTienda),
  )

  return storeOrders
    .filter((storeOrder) => sellerStoreIds.has(storeOrder.idTienda))
    .map((storeOrder) => {
      const order = data.pedidos.find((item) => item.idPedido === storeOrder.idPedido)
      const buyer = data.usuarios.find((item) => item.idUsuario === order?.idUsuario)
      const store = data.tiendas.find((item) => item.idTienda === storeOrder.idTienda)
      const details = data.pedidoDetalles.filter((detail) => detail.idPedidoTienda === storeOrder.idPedidoTienda)
      const productSummary = details
        .map((detail) => {
          const product = data.productos.find((item) => item.idProducto === detail.idProducto)
          return `${product?.nombreProducto ?? 'Producto'} x ${detail.cantidad}`
        })
        .join(', ')

      return {
        id: buildConversationThreadId(storeOrder.idPedidoTienda),
        orderId: storeOrder.idPedido,
        storeOrderId: storeOrder.idPedidoTienda,
        buyerId: buyer?.idUsuario ?? 0,
        sellerId: user.idUsuario,
        buyerName: buyer ? `${buyer.nombres} ${buyer.apellidos ?? ''}`.trim() : 'Comprador',
        sellerName: `${user.nombres} ${user.apellidos ?? ''}`.trim(),
        storeName: store?.nombreTienda ?? 'Mi tienda',
        productSummary,
      }
    })
}
