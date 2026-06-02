import type { AuthUser, DireccionUsuario, PortalResumen } from '../../../types/portal'
import type { BuyerProduct, OrderBundle, ProfileSection } from '../types'
import { formatBs, getInitials } from '../utils'
import { resolveImageUrl, getImageErrorHandler } from '../../../utils/imageUrlResolver'
import { apiBaseUrl } from '../../../services/apiClient'

type ProfileScreenProps = {
  data: PortalResumen
  user: AuthUser
  activeSection: ProfileSection
  favoriteProducts: BuyerProduct[]
  orders: OrderBundle[]
  onSectionChange: (section: ProfileSection) => void
  onOpenOrders: () => void
  onOpenFavorites: () => void
}

const sections: Array<{ id: ProfileSection; label: string }> = [
  { id: 'profile', label: 'Mi perfil' },
  { id: 'orders', label: 'Compras' },
  { id: 'favorites', label: 'Favoritos' },
  { id: 'addresses', label: 'Direcciones' },
]

export function ProfileScreen({
  data,
  user,
  activeSection,
  favoriteProducts,
  orders,
  onSectionChange,
  onOpenOrders,
  onOpenFavorites,
}: ProfileScreenProps) {
  const addresses = data.direccionesUsuario.filter((address) => address.idUsuario === user.idUsuario)

  return (
    <section className="grid gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
      <aside className="space-y-4">
        <section className="rounded-xl border border-[#ead2bf] bg-white p-5 shadow-sm shadow-[#8c3b1a]/8">
          <div className="flex items-center gap-4">
            {user.fotoPerfilUrl ? (
              <img
                className="h-20 w-20 rounded-full border-4 border-[#fff4e6] object-cover"
                src={user.fotoPerfilUrl}
                alt={user.nombres}
              />
            ) : (
              <div className="grid h-20 w-20 place-items-center rounded-full bg-[#4a2414] text-2xl font-black text-white">
                {getInitials(user)}
              </div>
            )}
            <div className="min-w-0">
              <h1 className="truncate text-2xl font-black text-[#2b160e]">
                {user.nombres} {user.apellidos ?? ''}
              </h1>
              <p className="truncate text-sm font-semibold text-[#725848]">{user.email}</p>
              <p className="mt-1 text-sm font-black text-[#315a2e]">{user.telefono ?? 'Sin celular'}</p>
            </div>
          </div>
        </section>

        <nav className="space-y-2">
          {sections.map((section) => (
            <button
              key={section.id}
              className={[
                'flex w-full items-center justify-between rounded-xl px-4 py-3 text-left font-black transition',
                activeSection === section.id
                  ? 'border-l-4 border-[#c7471c] bg-[#fff1e7] text-[#c7471c]'
                  : 'bg-white text-[#4a2414] hover:bg-[#fffaf5]',
              ].join(' ')}
              type="button"
              onClick={() => onSectionChange(section.id)}
            >
              {section.label}
              <span className="text-xs text-[#8a6b55]">
                {section.id === 'orders' ? orders.length : section.id === 'favorites' ? favoriteProducts.length : ''}
              </span>
            </button>
          ))}
        </nav>
      </aside>

      <div className="min-w-0 rounded-xl border border-[#ead2bf] bg-white p-6 shadow-sm shadow-[#8c3b1a]/8">
        {activeSection === 'profile' ? <ProfileSummary user={user} /> : null}
        {activeSection === 'orders' ? <OrdersSummary orders={orders} onOpenOrders={onOpenOrders} /> : null}
        {activeSection === 'favorites' ? (
          <FavoritesSummary products={favoriteProducts} onOpenFavorites={onOpenFavorites} />
        ) : null}
        {activeSection === 'addresses' ? <AddressSummary addresses={addresses} /> : null}
      </div>
    </section>
  )
}

function ProfileSummary({ user }: { user: AuthUser }) {
  return (
    <section>
      <h2 className="text-2xl font-black text-[#2b160e]">Datos de cuenta</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <ProfileLine label="Nombres" value={user.nombres} />
        <ProfileLine label="Apellidos" value={user.apellidos || 'No registrado'} />
        <ProfileLine label="Correo" value={user.email} />
        <ProfileLine label="Celular" value={user.telefono || 'No registrado'} />
        <ProfileLine label="Rol activo" value={user.rolActivo === 'CLIENTE' ? 'Comprador' : 'Vendedor'} />
        <ProfileLine label="Estado" value={user.estado} />
      </div>
    </section>
  )
}

function OrdersSummary({ orders, onOpenOrders }: { orders: OrderBundle[]; onOpenOrders: () => void }) {
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-black text-[#2b160e]">Compras y pedidos</h2>
        <button className="rounded-xl bg-[#c7471c] px-4 py-3 font-black text-white" type="button" onClick={onOpenOrders}>
          Ver pedidos
        </button>
      </div>
      <div className="mt-5 space-y-3">
        {orders.slice(0, 4).map((bundle) => (
          <article key={bundle.order.idPedido} className="rounded-xl border border-[#ead2bf] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-black text-[#2b160e]">Pedido #{bundle.order.idPedido}</p>
              <span className="rounded-full bg-[#fff4e6] px-3 py-1 text-xs font-black text-[#6b3b24]">
                {bundle.order.estadoPedido}
              </span>
            </div>
            <p className="mt-2 text-sm font-semibold text-[#725848]">
              {bundle.storeOrders.length} tienda(s) - {formatBs(bundle.order.total)}
            </p>
          </article>
        ))}
        {orders.length === 0 ? <p className="font-semibold text-[#725848]">Aun no tienes compras.</p> : null}
      </div>
    </section>
  )
}

function FavoritesSummary({
  products,
  onOpenFavorites,
}: {
  products: BuyerProduct[]
  onOpenFavorites: () => void
}) {
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-black text-[#2b160e]">Favoritos</h2>
        <button className="rounded-xl bg-[#315a2e] px-4 py-3 font-black text-white" type="button" onClick={onOpenFavorites}>
          Ver favoritos
        </button>
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-2">
        {products.slice(0, 6).map((item) => (
          <article key={item.producto.idProducto} className="grid grid-cols-[72px_1fr] gap-3 rounded-xl border border-[#ead2bf] p-3">
            <img className="h-[72px] w-[72px] rounded-lg object-cover" src={resolveImageUrl(item.imagen, apiBaseUrl)} alt={item.producto.nombreProducto} onError={getImageErrorHandler()} />
            <div>
              <p className="font-black text-[#2b160e]">{item.producto.nombreProducto}</p>
              <p className="text-sm font-semibold text-[#725848]">{item.tienda.nombreTienda}</p>
              <p className="mt-1 font-black text-[#c7471c]">{formatBs(item.producto.precio)}</p>
            </div>
          </article>
        ))}
        {products.length === 0 ? <p className="font-semibold text-[#725848]">No guardaste favoritos con esta sesion.</p> : null}
      </div>
    </section>
  )
}

function AddressSummary({ addresses }: { addresses: DireccionUsuario[] }) {
  return (
    <section>
      <h2 className="text-2xl font-black text-[#2b160e]">Direcciones</h2>
      <div className="mt-5 space-y-3">
        {addresses.map((address) => (
          <article key={address.idDireccion} className="rounded-xl border border-[#ead2bf] p-4">
            <p className="font-black text-[#2b160e]">{address.alias || 'Direccion'}</p>
            <p className="mt-1 text-sm font-semibold text-[#725848]">{address.direccionTexto}</p>
            <p className="text-sm font-semibold text-[#725848]">{address.ciudad}, {address.departamento ?? 'Tarija'}</p>
          </article>
        ))}
        {addresses.length === 0 ? <p className="font-semibold text-[#725848]">No hay direcciones guardadas.</p> : null}
      </div>
    </section>
  )
}

function ProfileLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[#ead2bf] bg-[#fffaf2] p-4">
      <p className="text-xs font-black uppercase tracking-[0.16em] text-[#8a6b55]">{label}</p>
      <p className="mt-2 font-black text-[#2b160e]">{value}</p>
    </div>
  )
}
