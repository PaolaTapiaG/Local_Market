import { ConversationPanel } from '../../messages/ConversationPanel'
import type { AuthUser, PortalResumen } from '../../../types/portal'
import {
  buildConversationThreadId,
  useLocalConversations,
  type ConversationThread,
} from '../../../hooks/useLocalConversations'
import type { OrderBundle } from '../types'

type BuyerMessagesScreenProps = {
  data: PortalResumen
  user: AuthUser
  orders: OrderBundle[]
}

export function BuyerMessagesScreen({ data, user, orders }: BuyerMessagesScreenProps) {
  const threads = buildBuyerThreads(data, user, orders)
  const conversations = useLocalConversations(threads)

  return (
    <section className="space-y-5">
      <div>
        <h1 className="font-serif text-4xl font-black text-[#4a2414]">Mensajes</h1>
        <p className="mt-2 font-semibold text-[#725848]">
          Coordina pago, entrega o recojo directamente con cada vendedor.
        </p>
      </div>
      <ConversationPanel
        currentRole="buyer"
        currentUserName={`${user.nombres} ${user.apellidos ?? ''}`.trim()}
        emptyText="Compra un producto para abrir una conversacion con el vendedor."
        threads={threads}
        getMessages={conversations.getThreadMessages}
        onSendMessage={conversations.sendMessage}
      />
    </section>
  )
}

function buildBuyerThreads(
  data: PortalResumen,
  user: AuthUser,
  orders: OrderBundle[],
): ConversationThread[] {
  return orders.flatMap((bundle) =>
    bundle.storeOrders.map((storeOrder) => {
      const store = data.tiendas.find((item) => item.idTienda === storeOrder.idTienda)
      const seller = data.usuarios.find((item) => item.idUsuario === store?.idUsuario)
      const details = bundle.details.filter((detail) => detail.idPedidoTienda === storeOrder.idPedidoTienda)
      const productSummary = details
        .map((detail) => {
          const product = data.productos.find((item) => item.idProducto === detail.idProducto)
          return `${product?.nombreProducto ?? 'Producto'} x ${detail.cantidad}`
        })
        .join(', ')

      return {
        id: buildConversationThreadId(storeOrder.idPedidoTienda),
        orderId: bundle.order.idPedido,
        storeOrderId: storeOrder.idPedidoTienda,
        buyerId: user.idUsuario,
        sellerId: store?.idUsuario ?? 0,
        buyerName: `${user.nombres} ${user.apellidos ?? ''}`.trim(),
        sellerName: seller ? `${seller.nombres} ${seller.apellidos ?? ''}`.trim() : 'Vendedor',
        storeName: store?.nombreTienda ?? 'Tienda',
        productSummary,
      }
    }),
  )
}
