import { useState } from 'react'
import { MarketplaceHeader } from './components/MarketplaceHeader'
import { Badge, Button } from './components/ui'
import { useAuth } from './hooks/useAuth'
import { usePortalData } from './hooks/usePortalData'
import { AdminDashboardView } from './views/AdminDashboardView'
import { AuthView } from './views/AuthView'
import { BuyerMarketplaceView } from './views/BuyerMarketplaceView'
import { SellerConfigView } from './views/SellerConfigView'
import { SellerCustomersView } from './views/SellerCustomersView'
import { SellerDashboardView } from './views/SellerDashboardView'
import { SellerMessagesView } from './views/SellerMessagesView'
import { SellerOrdersView } from './views/SellerOrdersView'
import { SellerPaymentsView } from './views/SellerPaymentsView'
import { SellerProductsView } from './views/SellerProductsView'
import { SellerReviewsView } from './views/SellerReviewsView'
import { SellerStoreProfileView } from './views/SellerStoreProfileView'
import type { SellerPanelView } from './components/seller'
import type { PortalResumen } from './types/portal'

export default function App() {
  const auth = useAuth()
  const { data, loading, error, backendUnavailable, reload } = usePortalData()
  const portalData = data ?? emptyPortalResumen
  const role = auth.session?.usuario.rolActivo
  const [sellerView, setSellerView] = useState<'tienda' | 'comprar'>('tienda')
  const [sellerPanelView, setSellerPanelView] = useState<SellerPanelView>('resumen')
  const [showAuthForm, setShowAuthForm] = useState(false)
  const isBuyerSurface = !auth.session || role === 'CLIENTE'
  const isSellerDashboard = role === 'VENDEDOR' && sellerView === 'tienda'

  function openAuthForm() {
    setShowAuthForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (auth.loading) {
    return (
      <main className="min-h-screen bg-linear-to-br from-orange-50 via-white to-amber-50">
        <MarketplaceHeader />
        <div className="mx-auto max-w-7xl px-5 py-10 font-semibold text-gray-600">
          Preparando sesion...
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-white">
      {!isBuyerSurface && !isSellerDashboard ? <MarketplaceHeader /> : null}

      {!auth.session ? (
        showAuthForm ? (
          <div className="min-h-screen bg-[#fffaf1]">
            <div className="mx-auto max-w-7xl px-5 pt-5">
              <button
                className="rounded-xl border border-[#e0c2ad] bg-white px-4 py-3 font-black text-[#4a2414] transition hover:bg-[#fff4e6]"
                type="button"
                onClick={() => setShowAuthForm(false)}
              >
                Volver al marketplace
              </button>
            </div>
            <AuthView onLogin={auth.login} onRegister={auth.register} />
          </div>
        ) : (
          <BuyerMarketplaceView
            data={portalData}
            backendUnavailable={backendUnavailable}
            onReload={reload}
            onLoginClick={openAuthForm}
          />
        )
      ) : (
        <>
          {!isBuyerSurface && !isSellerDashboard ? <div className="mx-auto max-w-7xl px-5 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-100 bg-white px-5 py-4 shadow-lg shadow-orange-600/10">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-orange-600">
                  Portal multivendedor
                </p>
                <h1 className="text-2xl font-black text-gray-950">
                  {auth.session.usuario.nombres} conectado como {roleLabel(role)}
                </h1>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant={backendUnavailable ? 'light' : 'orange'}>
                  {loading ? 'Cargando datos...' : error ? 'Sin conexion PostgreSQL' : 'PostgreSQL conectado'}
                </Badge>
                {role === 'VENDEDOR' ? (
                  <Button
                    type="button"
                    variant="tertiary"
                    onClick={() => setSellerView((current) => current === 'tienda' ? 'comprar' : 'tienda')}
                  >
                    {sellerView === 'tienda' ? 'Comprar productos' : 'Volver a mi tienda'}
                  </Button>
                ) : null}
                <Button type="button" variant="secondary" onClick={() => void auth.logout()}>
                  Cerrar sesion
                </Button>
              </div>
            </div>
          </div> : null}

          {role === 'CLIENTE' ? (
            <BuyerMarketplaceView
              data={portalData}
              user={auth.session.usuario}
              backendUnavailable={backendUnavailable}
              onReload={reload}
              onLogout={() => void auth.logout()}
            />
          ) : null}
          {role === 'VENDEDOR' && sellerView === 'comprar' ? (
            <BuyerMarketplaceView
              data={portalData}
              user={auth.session.usuario}
              backendUnavailable={backendUnavailable}
              onReload={reload}
            />
          ) : null}
          {role === 'VENDEDOR' && sellerView === 'tienda' ? (
            sellerPanelView === 'pedidos' ? (
              <SellerOrdersView
                user={auth.session.usuario}
                onLogout={() => void auth.logout()}
                onNavigate={setSellerPanelView}
              />
            ) : sellerPanelView === 'pagos' ? (
              <SellerPaymentsView
                user={auth.session.usuario}
                onLogout={() => void auth.logout()}
                onNavigate={setSellerPanelView}
              />
            ) : sellerPanelView === 'productos' ? (
              <SellerProductsView
                user={auth.session.usuario}
                onLogout={() => void auth.logout()}
                onNavigate={setSellerPanelView}
              />
            ) : sellerPanelView === 'mensajes' ? (
              <SellerMessagesView
                user={auth.session.usuario}
                onLogout={() => void auth.logout()}
                onNavigate={setSellerPanelView}
              />
            ) : sellerPanelView === 'ubicacion' ? (
              <SellerStoreProfileView
                user={auth.session.usuario}
                onLogout={() => void auth.logout()}
                onNavigate={setSellerPanelView}
              />
            ) : sellerPanelView === 'clientes' ? (
              <SellerCustomersView
                user={auth.session.usuario}
                onLogout={() => void auth.logout()}
                onNavigate={setSellerPanelView}
              />
            ) : sellerPanelView === 'resenas' ? (
              <SellerReviewsView
                user={auth.session.usuario}
                onLogout={() => void auth.logout()}
                onNavigate={setSellerPanelView}
              />
            ) : sellerPanelView === 'configuracion' ? (
              <SellerConfigView
                user={auth.session.usuario}
                onLogout={() => void auth.logout()}
                onNavigate={setSellerPanelView}
              />
            ) : (
              <SellerDashboardView
                data={data}
                user={auth.session.usuario}
                backendUnavailable={backendUnavailable}
                onReload={reload}
                onLogout={() => void auth.logout()}
                onNavigate={setSellerPanelView}
              />
            )
          ) : null}
          {role === 'ADMINISTRADOR' ? (
            <AdminDashboardView data={portalData} backendUnavailable={backendUnavailable} />
          ) : null}
        </>
      )}
    </main>
  )
}

function roleLabel(role: string | undefined) {
  if (role === 'ADMINISTRADOR') {
    return 'administrador'
  }

  if (role === 'VENDEDOR') {
    return 'vendedor'
  }

  return 'comprador'
}

const emptyPortalResumen: PortalResumen = {
  roles: [],
  usuarios: [],
  usuarioRoles: [],
  direccionesUsuario: [],
  tiendas: [],
  categorias: [],
  productos: [],
  productoImagenes: [],
  carritos: [],
  carritoDetalles: [],
  pedidos: [],
  pedidoTiendas: [],
  pedidoDetalles: [],
  metodosPago: [],
  pagos: [],
  entregas: [],
  resenas: [],
  favoritos: [],
}
