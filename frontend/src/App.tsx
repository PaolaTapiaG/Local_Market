import { TarjetaResumenCompra } from './components/CheckoutSummaryCard'
import { EncabezadoMarketplace } from './components/MarketplaceHeader'
import { BarraBusquedaMarketplace } from './components/MarketplaceSearchBar'
import { PanelProductosCercanos } from './components/NearbyProductsPanel'
import { MapaUbicacionTiempoReal } from './components/RealTimeLocationMap'
import { Card, Eyebrow } from './components/ui'
import { useMercadoArtesanal } from './hooks/useMarketplace'

export default function App() {
  const mercado = useMercadoArtesanal()

  return (
    <main className="min-h-screen bg-linear-to-br from-purple-50 via-white to-purple-50">
      {/* Header */}
      <EncabezadoMarketplace />

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-5 py-8">
        <div className="mb-8">
          <Eyebrow>Descubre productos locales cerca de ti</Eyebrow>
          <h1 className="mb-3 text-4xl font-bold text-gray-900 md:text-5xl">
            Marketplace geoubicado
          </h1>
          <p className="max-w-2xl text-lg text-gray-600">
            Conecta con artesanos locales. Compra con confianza usando QR local y pago inmediato.
          </p>
        </div>

        {/* Search Bar */}
        <BarraBusquedaMarketplace
          direccion={mercado.direccion}
          categoria={mercado.categoria}
          categorias={mercado.categorias}
          onCambiarDireccion={mercado.setDireccion}
          onCambiarCategoria={mercado.setCategoria}
          onBuscar={mercado.buscar}
        />
      </section>

      {/* Error Message */}
      {mercado.error ? (
        <div className="mx-auto max-w-7xl px-5 pb-6">
          <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-red-700">
            {mercado.error}
          </div>
        </div>
      ) : null}

      {/* Main Content - Map + Products + Checkout */}
      <section className="mx-auto max-w-7xl px-5 py-8">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          {/* Map and Products */}
          <div className="grid gap-6 lg:grid-rows-[auto_1fr]">
            {/* Map */}
            <Card className="lg:row-span-2 lg:min-h-150">
              <MapaUbicacionTiempoReal
                productos={mercado.productos.map((producto) => ({
                  id: producto.idProducto,
                  nombre: producto.nombreProducto,
                  nombreArtesano: producto.nombreArtesano,
                  latitud: producto.latitud,
                  longitud: producto.longitud,
                }))}
                idProductoSeleccionado={mercado.productoSeleccionado?.idProducto ?? null}
                mostrarRuta={Boolean(mercado.resultadoPago)}
                onCambiarUbicacion={(ubicacion) => {
                  void mercado.registrarUbicacionTiempoReal(ubicacion)
                }}
              />
            </Card>

            {/* Products List */}
            <Card>
              <PanelProductosCercanos
                productos={mercado.productos}
                cargando={mercado.cargando}
                idProductoSeleccionado={mercado.productoSeleccionado?.idProducto ?? null}
                onSeleccionar={mercado.setProductoSeleccionado}
              />
            </Card>
          </div>

          {/* Checkout Sidebar */}
          <div>
            <TarjetaResumenCompra
              direccion={mercado.direccion}
              productoSeleccionado={mercado.productoSeleccionado}
              resultadoPago={mercado.resultadoPago}
              modoEntrega={mercado.modoEntrega}
              onCambiarModoEntrega={mercado.setModoEntrega}
              onPagar={mercado.pagarProductoSeleccionado}
              pagando={mercado.pagando}
            />
          </div>
        </div>
      </section>
    </main>
  )
}
