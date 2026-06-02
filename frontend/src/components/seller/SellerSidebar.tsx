import { SellerIcon, type SellerIconName } from './SellerIcon'

export type SellerPanelView = 'pagos' | 'pedidos' | 'productos' | 'resumen' | 'ubicacion' | 'clientes' | 'resenas' | 'mensajes' | 'configuracion'

type SellerSidebarProps = {
  activeView: SellerPanelView
  onLogout: () => void
  onNavigate: (view: SellerPanelView) => void
}

const menuItems: Array<{ label: string; icon: SellerIconName; view?: SellerPanelView }> = [
  { label: 'Resumen', icon: 'home', view: 'resumen' },
  { label: 'Productos', icon: 'tag', view: 'productos' },
  { label: 'Pedidos', icon: 'shopping-bag', view: 'pedidos' },
  { label: 'Pagos', icon: 'wallet', view: 'pagos' },
  { label: 'Mensajes', icon: 'message', view: 'mensajes' },
  { label: 'Clientes', icon: 'user', view: 'clientes' },
  { label: 'Reseñas', icon: 'star', view: 'resenas' },
  { label: 'Ubicación', icon: 'map-pin', view: 'ubicacion' },
  { label: 'Configuración', icon: 'settings', view: 'configuracion' },
]

export function SellerSidebar({ activeView, onLogout, onNavigate }: SellerSidebarProps) {
  return (
    <aside className="relative overflow-hidden bg-[#263016] px-7 py-8 text-[#fff7e8] shadow-[12px_0_40px_rgba(38,48,22,0.24)] lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_15%,rgba(223,147,73,0.22),transparent_28%),linear-gradient(160deg,rgba(255,255,255,0.08),transparent_45%)]" />
      <div className="relative z-10 flex min-h-full flex-col">
        <div className="mb-9 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-md bg-[#e7ad62] text-[#263016] shadow-lg shadow-black/20">
            <span className="text-xl font-black">M</span>
          </div>
          <div className="text-3xl font-black tracking-tight">
            Mercado <span className="text-[#df6a35]">Local</span>
          </div>
        </div>

        <div className="mb-7 grid place-items-center text-center">
          <StoreVesselLogo />
          <h2 className="mt-4 text-2xl font-black">Cerámica Andina</h2>
          <p className="mt-1 text-sm font-bold text-[#f2c36d]">Panel vendedor</p>
        </div>

        <div className="mb-6 h-px bg-[#d7c07b]/25" />

        <nav className="space-y-2" aria-label="Menú del vendedor">
          {menuItems.map((item) => (
            <button
              key={item.label}
              className={[
                'flex w-full items-center gap-4 rounded-xl px-4 py-3 text-left text-base font-bold transition',
                item.view === activeView
                  ? 'bg-[#79843f]/70 text-white shadow-lg shadow-black/15'
                  : 'text-[#f7eddc]/90 hover:bg-white/10 hover:text-white',
              ].join(' ')}
              onClick={() => item.view ? onNavigate(item.view) : undefined}
              type="button"
            >
              <SellerIcon className="h-5 w-5 shrink-0" name={item.icon} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-6 h-px bg-[#d7c07b]/25" />

        <button
          className="relative z-10 mt-5 flex w-full items-center gap-4 rounded-xl px-4 py-3 text-left text-base font-bold text-[#fff7e8] transition hover:bg-white/10"
          onClick={onLogout}
          type="button"
        >
          <SellerIcon className="h-5 w-5" name="log-out" />
          Cerrar sesión
        </button>

        <SidebarLandscape />
      </div>
    </aside>
  )
}

function StoreVesselLogo() {
  return (
    <div className="grid h-32 w-32 place-items-center rounded-full border border-[#f4d8ac] bg-[#fff7e8] shadow-xl shadow-black/20">
      <svg className="h-24 w-24 text-[#bf5d2f]" fill="none" viewBox="0 0 120 120">
        <circle cx="60" cy="60" fill="#fff7e8" r="54" />
        <path d="M45 34c0 9-8 11-8 27 0 20 11 36 23 36s23-16 23-36c0-16-8-18-8-27H45Z" fill="#bf5d2f" />
        <path d="M46 34h28c3 0 5-2 5-5s-2-5-5-5H46c-3 0-5 2-5 5s2 5 5 5Z" fill="#7a341e" />
        <path d="M41 56h38" stroke="#fff3d9" strokeWidth="4" />
        <path d="m44 66 8 7 8-7 8 7 8-7" stroke="#fff3d9" strokeWidth="3" />
        <path d="M47 82h26" stroke="#fff3d9" strokeWidth="4" />
        <path d="M29 59c7-3 9-11 12-18" stroke="#2f4a2c" strokeWidth="3" />
        <path d="M91 59c-7-3-9-11-12-18" stroke="#2f4a2c" strokeWidth="3" />
        <path d="M30 48c-5-2-9 0-12 4" stroke="#2f4a2c" strokeWidth="3" />
        <path d="M90 48c5-2 9 0 12 4" stroke="#2f4a2c" strokeWidth="3" />
      </svg>
    </div>
  )
}

function SidebarLandscape() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute bottom-0 left-0 right-0 h-52 w-full text-[#c8c06d] opacity-25"
      fill="none"
      viewBox="0 0 290 210"
    >
      <path d="M0 160 57 99l35 39 56-82 42 63 35-41 65 82" stroke="currentColor" strokeWidth="4" />
      <path d="m28 177 18-35 17 35" stroke="currentColor" strokeWidth="3" />
      <path d="M46 142v54" stroke="currentColor" strokeWidth="3" />
      <path d="m97 186 18-45 18 45" stroke="currentColor" strokeWidth="3" />
      <path d="M115 141v56" stroke="currentColor" strokeWidth="3" />
      <path d="M176 187c4-23 17-38 39-45 2 24-9 40-39 45Z" stroke="currentColor" strokeWidth="3" />
      <path d="M206 183c4-18 17-30 38-36 0 21-11 34-38 36Z" stroke="currentColor" strokeWidth="3" />
      <path d="M0 195h290" stroke="currentColor" strokeWidth="3" />
    </svg>
  )
}
