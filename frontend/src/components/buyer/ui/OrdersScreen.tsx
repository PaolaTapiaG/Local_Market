import type { CrearPedidoCarritoCompradorResponse, PortalResumen } from '../../../types/portal'
import type { BuyerLocation, OrderBundle } from '../types'
import { formatBs } from '../utils'
import { DEFAULT_LOCATION } from '../../../constants/marketplace'
import { OrderRouteMap } from './OrderRouteMap'
import { StorePaymentPanel } from './StorePaymentPanel'

interface OrdersScreenProps {
  data: PortalResumen
  orders: OrderBundle[]
  selectedOrderId: number | null
  paymentResult: CrearPedidoCarritoCompradorResponse | null
  buyerLocation: BuyerLocation
  onSelectOrder: (orderId: number) => void
  onRefresh?: () => Promise<void>
}

export function OrdersScreen({
  data,
  orders,
  selectedOrderId,
  paymentResult,
  buyerLocation,
  onSelectOrder,
  onRefresh,
}: OrdersScreenProps) {
  const selectedOrder =
    orders.find((bundle) => bundle.order.idPedido === selectedOrderId) ?? orders[0] ?? null

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-serif text-4xl font-black text-[#4a2414]">Mis pedidos</h1>
          <p className="mt-2 font-semibold text-[#725848]">
            Estados, pagos y comprobantes se leen desde PostgreSQL.
          </p>
        </div>
        {onRefresh ? (
          <button
            className="rounded-xl border border-[#e0c2ad] bg-white px-4 py-3 font-black text-[#4a2414] transition hover:bg-[#fff4e6]"
            type="button"
            onClick={() => void onRefresh()}
          >
            Actualizar pedidos
          </button>
        ) : null}
      </div>

      {paymentResult ? (
        <section className="rounded-xl border border-[#cde5ce] bg-[#f4fbf1] p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="font-black text-[#315a2e]">{paymentResult.mensaje}</p>
              <p className="mt-1 text-sm font-semibold text-[#4f6a49]">
                Referencia {paymentResult.referenciaPago} - {formatBs(paymentResult.total)}
              </p>
            </div>
            <a
              className="inline-flex w-fit items-center justify-center rounded-xl bg-[#315a2e] px-5 py-3 font-black text-white transition hover:bg-[#274923]"
              href={paymentResult.comprobanteUrl}
              target="_blank"
              rel="noreferrer"
            >
              Ver comprobante
            </a>
          </div>
          {paymentResult.qrDataUrl ? (
            <img
              className="mt-4 h-40 w-40 rounded-lg border border-[#cde5ce] bg-white p-2"
              src={paymentResult.qrDataUrl}
              alt="QR local del pedido"
            />
          ) : null}
        </section>
      ) : null}

      {orders.length === 0 ? (
        <div className="rounded-xl border border-[#ead2bf] bg-white p-8 text-center">
          <p className="font-semibold text-[#725848]">Aun no tienes pedidos registrados.</p>
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[390px_minmax(0,1fr)]">
          <div className="space-y-3">
            {orders.map((bundle) => (
              <button
                key={bundle.order.idPedido}
                className={`w-full rounded-xl border p-4 text-left transition ${
                  selectedOrder?.order.idPedido === bundle.order.idPedido
                    ? 'border-[#c7471c] bg-[#fff4e6]'
                    : 'border-[#ead2bf] bg-white hover:bg-[#fffaf2]'
                }`}
                type="button"
                onClick={() => onSelectOrder(bundle.order.idPedido)}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-black text-[#2b160e]">
                      Pedido #{bundle.order.idPedido}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#725848]">
                      {bundle.storeOrders.length} tienda(s)
                    </p>
                  </div>
                  <span className="rounded-full bg-[#f5e8d8] px-3 py-1 text-xs font-black text-[#4b3425]">
                    {bundle.order.estadoPedido}
                  </span>
                </div>
                <p className="mt-3 text-lg font-black text-[#c7471c]">
                  {formatBs(bundle.order.total)}
                </p>
              </button>
            ))}
          </div>

          {selectedOrder ? (
            <OrderDetail
              data={data}
              bundle={selectedOrder}
              buyerLocation={buyerLocation}
            />
          ) : null}
        </div>
      )}
    </section>
  )
}

function OrderDetail({
  data,
  bundle,
  buyerLocation,
}: {
  data: PortalResumen
  bundle: OrderBundle
  buyerLocation: BuyerLocation
}) {
  const payments = data.pagos.filter((item) => item.idPedido === bundle.order.idPedido)
  const approvedPayments = payments.filter((item) => item.estadoPago === 'APROBADO').length

  return (
    <section className="rounded-xl border border-[#ead2bf] bg-white p-6 shadow-sm shadow-[#8c3b1a]/8">
      <div className="flex flex-col gap-3 border-b border-[#ead2bf] pb-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h2 className="text-2xl font-black text-[#2b160e]">
            Pedido #{bundle.order.idPedido}
          </h2>
          <p className="mt-1 font-semibold text-[#725848]">
            {bundle.order.fechaPedido ? new Date(bundle.order.fechaPedido).toLocaleString('es-BO') : 'Sin fecha'}
          </p>
        </div>
        <div className="text-left lg:text-right">
          <p className="text-sm font-semibold text-[#725848]">Pagos por tienda</p>
          <p className="font-black text-[#2b160e]">{approvedPayments} / {payments.length || bundle.storeOrders.length} aprobados</p>
        </div>
      </div>

      <div className="mt-5 space-y-5">
        {bundle.storeOrders.map((storeOrder) => {
          const store = data.tiendas.find((item) => item.idTienda === storeOrder.idTienda)
          const details = bundle.details.filter(
            (detail) => detail.idPedidoTienda === storeOrder.idPedidoTienda,
          )
          const delivery = data.entregas.find((item) => item.idPedidoTienda === storeOrder.idPedidoTienda)
          const payment = data.pagos.find((item) => item.idPedidoTienda === storeOrder.idPedidoTienda)
            ?? data.pagos.find((item) => item.idPedido === bundle.order.idPedido && !item.idPedidoTienda)
          const method = data.metodosPago.find((item) => item.idMetodoPago === payment?.idMetodoPago)

          return (
            <div key={storeOrder.idPedidoTienda} className="rounded-xl border border-[#ead2bf] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-black text-[#2b160e]">
                    {store?.nombreTienda ?? 'Tienda no registrada'}
                  </p>
                  <p className="text-sm font-semibold text-[#725848]">
                    Estado tienda: {storeOrder.estadoTienda}
                  </p>
                </div>
                <p className="font-black text-[#c7471c]">{formatBs(storeOrder.subtotalTienda)}</p>
              </div>
              <div className="mt-3 divide-y divide-[#ead2bf]">
                {details.map((detail) => {
                  const product = data.productos.find((item) => item.idProducto === detail.idProducto)
                  return (
                    <div key={detail.idPedidoDetalle} className="flex justify-between gap-4 py-2 text-sm">
                      <span className="font-semibold text-[#725848]">
                        {product?.nombreProducto ?? 'Producto'} x {detail.cantidad}
                      </span>
                      <span className="font-black text-[#2b160e]">{formatBs(detail.subtotal)}</span>
                    </div>
                  )
                })}
              </div>
              <StorePaymentPanel method={method} payment={payment} />
              <div className="mt-4">
                <OrderRouteMap
                  mode={delivery?.tipoEntrega ?? 'DELIVERY'}
                  storeName={store?.nombreTienda ?? 'Tienda'}
                  distanceKm={delivery?.distanciaKm}
                  origin={
                    delivery?.tipoEntrega === 'RECOJO_EN_TIENDA'
                      ? {
                          lat: buyerLocation.latitud,
                          lng: buyerLocation.longitud,
                        }
                      : {
                          lat: store?.latitud ?? DEFAULT_LOCATION.latitud,
                          lng: store?.longitud ?? DEFAULT_LOCATION.longitud,
                        }
                  }
                  destination={
                    delivery?.tipoEntrega === 'RECOJO_EN_TIENDA'
                      ? {
                          lat: store?.latitud ?? DEFAULT_LOCATION.latitud,
                          lng: store?.longitud ?? DEFAULT_LOCATION.longitud,
                        }
                      : {
                          lat: buyerLocation.latitud,
                          lng: buyerLocation.longitud,
                        }
                  }
                />
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
