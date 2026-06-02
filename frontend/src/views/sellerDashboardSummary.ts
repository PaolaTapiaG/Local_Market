import type { QuickAction, RecentOrder, SalesPoint, SalesSummaryItem, SellerMetric, StoreInsight } from '../components/seller'
import type { AuthUser, PedidoTienda, PortalResumen } from '../types/portal'
import { buildBestProducts, buildCategorySales, getAverageRating } from './sellerDashboardCatalog'
import { formatBs, formatShortDate, formatShortDateTime, mapStoreOrderStatus } from './sellerDashboardFormat'

export function buildSellerSummary(data: PortalResumen, user: AuthUser) {
  const tiendas = data.tiendas ?? []
  const productos = data.productos ?? []
  const pedidoTiendas = data.pedidoTiendas ?? []
  const pedidoDetalles = data.pedidoDetalles ?? []
  const pagos = data.pagos ?? []
  const resenas = data.resenas ?? []
  const store = tiendas.find((item) => item.idUsuario === user.idUsuario)
  const storeProducts = store ? productos.filter((product) => product.idTienda === store.idTienda) : []
  const storeOrders = store ? pedidoTiendas.filter((order) => order.idTienda === store.idTienda) : []
  const orderIds = new Set(storeOrders.map((order) => order.idPedido))
  const storeOrderIds = new Set(storeOrders.map((order) => order.idPedidoTienda))
  const orderDetails = pedidoDetalles.filter((detail) => storeOrders.some((order) => order.idPedidoTienda === detail.idPedidoTienda))
  const totalSales = storeOrders.reduce((total, order) => total + (order.subtotalTienda ?? 0), 0)
  const activeProducts = storeProducts.filter((product) => product.estado === 'DISPONIBLE').length
  const averageRating = getAverageRating(data, storeProducts, store?.idTienda)
  const productIds = new Set(storeProducts.map((product) => product.idProducto))
  const storeReviews = resenas.filter((review) => review.idTienda === store?.idTienda || (review.idProducto !== undefined && productIds.has(review.idProducto)))
  const storePayments = pagos.filter((payment) =>
    payment.idPedidoTienda ? storeOrderIds.has(payment.idPedidoTienda) : orderIds.has(payment.idPedido))
  const approvedSales = storePayments.filter((payment) => payment.estadoPago === 'APROBADO').reduce((total, payment) => total + (payment.monto ?? 0), 0)
  const pendingPayments = storePayments.filter((payment) => payment.estadoPago === 'PENDIENTE').length
  const customerIds = new Set(data.pedidos.filter((order) => orderIds.has(order.idPedido)).map((order) => order.idUsuario))

  return {
    bestProducts: buildBestProducts(data, storeProducts, orderDetails),
    categorySales: buildCategorySales(data, storeProducts, orderDetails),
    metrics: buildMetrics(totalSales, countPendingOrders(storeOrders), activeProducts, averageRating, storeReviews.length),
    quickActions: buildQuickActions(),
    recentOrders: buildRecentOrders(data, storeOrders),
    salesData: buildSalesData(data, storeOrders),
    salesSummary: buildSalesSummary(totalSales, storeOrders.length),
    storeInsights: buildStoreInsights(storeOrders.length, storeProducts.length, approvedSales),
    messagesCount: customerIds.size,
    notificationsCount: countPendingOrders(storeOrders) + pendingPayments,
    totalSales,
  }
}

function countPendingOrders(storeOrders: PedidoTienda[]) {
  return storeOrders.filter((order) => ['ACEPTADO', 'EN_PREPARACION', 'LISTO', 'PENDIENTE'].includes(order.estadoTienda)).length
}

function buildMetrics(totalSales: number, pendingOrders: number, activeProducts: number, averageRating: number, reviewCount: number): SellerMetric[] {
  return [
    { helper: 'Calculado desde pedidos de la tienda', icon: 'coins', label: 'Ventas totales', tone: 'olive', trend: totalSales > 0 ? 'up' : 'flat', value: formatBs(totalSales) },
    { helper: 'Pedidos por atender', icon: 'cart', label: 'Pedidos pendientes', tone: 'orange', trend: pendingOrders > 0 ? 'up' : 'flat', value: String(pendingOrders) },
    { helper: 'Productos disponibles', icon: 'box', label: 'Productos activos', tone: 'green', trend: activeProducts > 0 ? 'up' : 'flat', value: String(activeProducts) },
    { helper: reviewCount > 0 ? `Basado en ${reviewCount} resenas` : 'Sin resenas registradas', icon: 'rating', label: 'Calificacion promedio', tone: 'yellow', trend: 'star', value: averageRating > 0 ? `${averageRating.toFixed(1)} / 5` : '0 / 5' },
    { helper: 'Abre la pestana Mensajes para coordinar pedidos', icon: 'message', label: 'Nuevos mensajes', tone: 'clay', trend: 'flat', value: '0' },
  ]
}

function buildSalesSummary(totalSales: number, orderCount: number): SalesSummaryItem[] {
  return [
    { label: 'Ventas totales', value: formatBs(totalSales) },
    { label: 'Ticket promedio', value: formatBs(orderCount > 0 ? totalSales / orderCount : 0) },
    { label: 'Pedidos', value: String(orderCount) },
  ]
}

function buildSalesData(data: PortalResumen, storeOrders: PedidoTienda[]): SalesPoint[] {
  if (storeOrders.length === 0) {
    return [{ date: 'Sin datos', value: 0 }]
  }

  const storeOrderByOrderId = new Map(storeOrders.map((order) => [order.idPedido, order]))
  const dailySales = new Map<string, number>()
  data.pedidos
    .filter((order) => storeOrderByOrderId.has(order.idPedido))
    .forEach((order) => {
      const date = formatShortDate(order.fechaPedido)
      const storeOrder = storeOrderByOrderId.get(order.idPedido)
      dailySales.set(date, (dailySales.get(date) ?? 0) + (storeOrder?.subtotalTienda ?? 0))
    })

  return dailySales.size === 0
    ? [{ date: 'Sin ventas', value: 0 }]
    : Array.from(dailySales.entries()).map(([date, value]) => ({ date, value }))
}

function buildRecentOrders(data: PortalResumen, storeOrders: PedidoTienda[]): RecentOrder[] {
  return [...storeOrders].sort((left, right) => getOrderTime(data, right.idPedido) - getOrderTime(data, left.idPedido)).slice(0, 5).map((storeOrder) => {
    const order = data.pedidos.find((item) => item.idPedido === storeOrder.idPedido)
    const client = data.usuarios.find((item) => item.idUsuario === order?.idUsuario)
    return {
      client: client ? `${client.nombres} ${client.apellidos ?? ''}`.trim() : 'Cliente no encontrado',
      date: formatShortDateTime(order?.fechaPedido),
      id: `#ML-${String(storeOrder.idPedido).padStart(5, '0')}`,
      orderId: storeOrder.idPedido,
      status: mapStoreOrderStatus(storeOrder.estadoTienda),
      storeOrderId: storeOrder.idPedidoTienda,
      total: formatBs(storeOrder.subtotalTienda ?? 0),
    }
  })
}

function buildQuickActions(): QuickAction[] {
  return [
    { icon: 'plus', label: 'Nuevo producto', primary: true, view: 'productos' },
    { icon: 'orders', label: 'Ver pedidos', view: 'pedidos' },
    { icon: 'stock', label: 'Actualizar stock', view: 'productos' },
    { icon: 'promotion', label: 'Crear promocion', view: 'productos' },
  ]
}

function getOrderTime(data: PortalResumen, orderId: number) {
  const order = data.pedidos.find((item) => item.idPedido === orderId)
  return order?.fechaPedido ? new Date(order.fechaPedido).getTime() : 0
}

function buildStoreInsights(orderCount: number, productCount: number, approvedSales: number): StoreInsight[] {
  const activity = [0, productCount, orderCount, Math.round(approvedSales / 100)].map((value) => Math.max(value, 0))
  return [
    { helper: 'Visitas no registradas en PostgreSQL', icon: 'store', lineColor: '#6b7b35', title: 'Visitas a la tienda', value: '0', values: [0, 0, 0, 0, 0, 0] },
    { helper: orderCount > 0 ? 'Calculada con pedidos reales' : 'Sin conversiones registradas', icon: 'filter', lineColor: '#d85d2f', title: 'Conversion', value: productCount > 0 ? `${Math.min(100, (orderCount / productCount) * 100).toFixed(1)}%` : '0%', values: activity.length > 1 ? activity : [0, 0, 0] },
  ]
}
