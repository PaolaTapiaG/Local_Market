import type { OrderDetail, OrderStatus, OrderSummary, SellerOrder } from '../components/seller'
import type { PedidoTienda, PortalResumen } from '../types/portal'
import { formatMoney } from '../utils/formatters'
import { getImagenPrincipal } from '../utils/portalSelectors'

export function buildOrderSummaries(orders: PedidoTienda[]): OrderSummary[] {
  return [
    {
      icon: 'cart',
      label: 'Pendientes',
      tone: 'orange',
      value: String(orders.filter((order) => order.estadoTienda === 'PENDIENTE').length),
      variation: 'por atender',
    },
    {
      icon: 'box',
      label: 'En preparacion',
      tone: 'blue',
      value: String(orders.filter((order) => order.estadoTienda === 'EN_PREPARACION').length),
      variation: 'en proceso',
    },
    {
      icon: 'wallet',
      label: 'En camino',
      tone: 'purple',
      value: String(orders.filter((order) => order.estadoTienda === 'EN_CAMINO').length),
      variation: 'ruta activa',
    },
    {
      icon: 'rating',
      label: 'Entregados',
      tone: 'green',
      value: String(orders.filter((order) => order.estadoTienda === 'ENTREGADO').length),
      variation: 'completados',
    },
  ]
}

export function buildSellerOrders(data: PortalResumen, orders: PedidoTienda[]): SellerOrder[] {
  return orders.map((storeOrder) => {
    const order = data.pedidos.find((item) => item.idPedido === storeOrder.idPedido)
    const client = data.usuarios.find((item) => item.idUsuario === order?.idUsuario)
    const details = data.pedidoDetalles.filter((detail) => detail.idPedidoTienda === storeOrder.idPedidoTienda)
    const productImages = details.map((detail) => getImagenPrincipal(data, detail.idProducto)).filter(Boolean)

    return {
      id: formatStoreOrderId(storeOrder.idPedidoTienda),
      client: client ? `${client.nombres} ${client.apellidos ?? ''}`.trim() : 'Cliente no registrado',
      email: client?.email ?? 'Sin email',
      date: formatShortDateTime(order?.fechaPedido),
      delivery: getDeliveryLabel(data, storeOrder.idPedidoTienda),
      products: `${details.reduce((sum, detail) => sum + detail.cantidad, 0)} articulo(s)`,
      productImages,
      status: mapOrderStatus(storeOrder.estadoTienda),
      storeOrderId: storeOrder.idPedidoTienda,
      total: formatBs(storeOrder.subtotalTienda),
    }
  })
}

export function buildOrderDetail(data: PortalResumen, orders: PedidoTienda[], selectedId: string): OrderDetail {
  const selectedStoreOrderId = Number(selectedId.replace('#', ''))
  const storeOrder = orders.find((order) => order.idPedidoTienda === selectedStoreOrderId) ?? orders[0]
  if (!storeOrder) {
    throw new Error('No hay pedidos para mostrar.')
  }

  const order = data.pedidos.find((item) => item.idPedido === storeOrder.idPedido)
  const client = data.usuarios.find((item) => item.idUsuario === order?.idUsuario)
  const details = data.pedidoDetalles.filter((detail) => detail.idPedidoTienda === storeOrder.idPedidoTienda)
  const delivery = data.entregas.find((item) => item.idPedidoTienda === storeOrder.idPedidoTienda)
  const store = data.tiendas.find((item) => item.idTienda === storeOrder.idTienda)

  return {
    client: {
      badge: 'Comprador',
      email: client?.email ?? 'Sin email',
      name: client ? `${client.nombres} ${client.apellidos ?? ''}`.trim() : 'Cliente no registrado',
      phone: client?.telefono ?? 'Sin telefono',
    },
    createdAt: formatShortDateTime(order?.fechaPedido),
    deliveryAddress: [
      delivery?.tipoEntrega === 'RECOJO_EN_TIENDA' ? 'Recojo en tienda' : 'Entrega a domicilio',
      store?.direccionTexto ?? 'Direccion no registrada',
      store ? `${store.ciudad}, ${store.departamento ?? 'Tarija'}` : 'Tarija',
    ],
    id: formatStoreOrderId(storeOrder.idPedidoTienda),
    notes: paymentNote(data, order?.idPedido),
    products: details.map((detail) => {
      const product = data.productos.find((item) => item.idProducto === detail.idProducto)
      return {
        image: getImagenPrincipal(data, detail.idProducto),
        name: product?.nombreProducto ?? 'Producto no registrado',
        price: formatBs(detail.subtotal),
        quantity: detail.cantidad,
      }
    }),
    shipping: formatBs(delivery?.costoEntrega ?? 0),
    status: mapOrderStatus(storeOrder.estadoTienda),
    statusCode: storeOrder.estadoTienda,
    storeOrderId: storeOrder.idPedidoTienda,
    subtotal: formatBs(storeOrder.subtotalTienda),
    timeline: buildTimeline(storeOrder.estadoTienda),
    total: formatBs(storeOrder.subtotalTienda + (delivery?.costoEntrega ?? 0)),
  }
}

function paymentNote(data: PortalResumen, orderId?: number) {
  const payment = data.pagos.find((item) => item.idPedido === orderId)
  if (!payment) {
    return 'Este pedido no tiene pago registrado.'
  }

  const method = data.metodosPago.find((item) => item.idMetodoPago === payment.idMetodoPago)
  return `${method?.nombreMetodo ?? 'Pago local'}: ${payment.estadoPago}. Referencia ${payment.referenciaPago ?? 'sin referencia'}.`
}

function buildTimeline(status: PedidoTienda['estadoTienda']) {
  const order = ['PENDIENTE', 'ACEPTADO', 'EN_PREPARACION', 'LISTO', 'EN_CAMINO', 'ENTREGADO']
  const index = Math.max(0, order.indexOf(status))
  return [
    { title: 'Pedido recibido', description: 'Registrado en PostgreSQL', done: index > 0, active: index === 0 },
    { title: 'Aceptado por vendedor', description: 'Pendiente de preparacion', done: index > 1, active: index === 1 },
    { title: 'Preparacion', description: 'Producto en alistamiento', done: index > 3, active: index === 2 || index === 3 },
    { title: 'Entrega', description: 'Delivery o recojo en tienda', done: index >= 5, active: index === 4 },
  ]
}

function getDeliveryLabel(data: PortalResumen, storeOrderId: number) {
  const delivery = data.entregas.find((item) => item.idPedidoTienda === storeOrderId)
  return delivery?.tipoEntrega === 'RECOJO_EN_TIENDA' ? 'Recojo en tienda' : 'Delivery Tarija'
}

function mapOrderStatus(status: PedidoTienda['estadoTienda']): OrderStatus {
  if (status === 'EN_PREPARACION') return 'En preparacion'
  if (status === 'LISTO') return 'Listo para envio'
  if (status === 'EN_CAMINO') return 'En camino'
  if (status === 'ENTREGADO') return 'Entregado'
  return 'Pendiente'
}

function formatStoreOrderId(id: number) {
  return `#${String(id).padStart(6, '0')}`
}

function formatBs(value: number) {
  return `Bs ${formatMoney(value)}`
}

function formatShortDateTime(value?: string) {
  if (!value) {
    return 'Sin fecha'
  }

  return new Intl.DateTimeFormat('es-BO', {
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}
