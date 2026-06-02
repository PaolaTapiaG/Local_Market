import { useMemo } from 'react'
import { usePortalData } from './usePortalData'
import type { AuthUser, Pago, Pedido, PedidoDetalle, PedidoTienda, ProductoPg, Resena, Tienda, Usuario } from '../types/portal'

interface SellerDataState {
  data: ReturnType<typeof usePortalData>['data']
  sellerInfo: Tienda | null
  orders: PedidoTienda[]
  orderRecords: Pedido[]
  orderDetails: PedidoDetalle[]
  products: ProductoPg[]
  payments: Pago[]
  customers: Usuario[]
  reviews: Resena[]
  notificationsCount: number
  messagesCount: number
  loading: boolean
  error: string | null
  backendUnavailable: boolean
  reload: () => Promise<void>
}

export function useSellerData(user?: AuthUser): SellerDataState {
  const { data, loading, error, reload, backendUnavailable } = usePortalData()

  return useMemo(() => {
    if (!data) {
      return {
        data,
        sellerInfo: null,
        orders: [],
        orderRecords: [],
        orderDetails: [],
        products: [],
        payments: [],
        customers: [],
        reviews: [],
        notificationsCount: 0,
        messagesCount: 0,
        loading,
        error,
        backendUnavailable,
        reload,
      }
    }

    const sellerInfo = user
      ? data.tiendas.find((store) => store.idUsuario === user.idUsuario) ?? null
      : data.tiendas[0] ?? null
    const products = sellerInfo
      ? data.productos.filter((product) => product.idTienda === sellerInfo.idTienda && product.estado !== 'INACTIVO')
      : []
    const orders = sellerInfo
      ? data.pedidoTiendas.filter((order) => order.idTienda === sellerInfo.idTienda)
      : []
    const orderIds = new Set(orders.map((order) => order.idPedido))
    const storeOrderIds = new Set(orders.map((order) => order.idPedidoTienda))
    const productIds = new Set(products.map((product) => product.idProducto))
    const orderRecords = data.pedidos.filter((order) => orderIds.has(order.idPedido))
    const orderDetails = data.pedidoDetalles.filter((detail) => storeOrderIds.has(detail.idPedidoTienda))
    const payments = data.pagos.filter((payment) =>
      payment.idPedidoTienda
        ? storeOrderIds.has(payment.idPedidoTienda)
        : orderIds.has(payment.idPedido),
    )
    const customerIds = new Set(orderRecords.map((order) => order.idUsuario))
    const customers = data.usuarios.filter((customer) => customerIds.has(customer.idUsuario))
    const reviews = data.resenas.filter(
      (review) =>
        review.idTienda === sellerInfo?.idTienda ||
        (review.idProducto !== undefined && productIds.has(review.idProducto)),
    )
    const pendingOrders = orders.filter((order) =>
      !['ENTREGADO', 'CANCELADO'].includes(order.estadoTienda),
    ).length
    const pendingPayments = payments.filter((payment) => payment.estadoPago === 'PENDIENTE').length

    return {
      data,
      sellerInfo,
      orders,
      orderRecords,
      orderDetails,
      products,
      payments,
      customers,
      reviews,
      notificationsCount: pendingOrders + pendingPayments,
      messagesCount: customers.length,
      loading,
      error,
      backendUnavailable,
      reload,
    }
  }, [data, error, loading, reload, backendUnavailable, user])
}
