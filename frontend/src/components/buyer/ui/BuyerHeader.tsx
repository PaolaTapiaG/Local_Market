import { getInitials } from '../utils'
import type { AuthUser } from '../../../types/portal'
import type { BuyerScreen } from '../types'

interface BuyerHeaderProps {
  cartCount: number
  favoritesCount: number
  query: string
  screen: BuyerScreen
  user?: AuthUser
  onGoCart: () => void
  onGoHome: () => void
  onGoCatalog: () => void
  onGoFavorites: () => void
  onGoMessages: () => void
  onGoProfile: () => void
  onLoginClick?: () => void
  onLogout?: () => void
  onQueryChange: (value: string) => void
}

function HeaderAction({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      className={[
        'flex items-center gap-2 rounded-xl px-3 py-2 transition',
        active
          ? 'bg-[#fff1e7] text-[#c7471c]'
          : 'text-[#2b160e] hover:bg-[#fff1e7] hover:text-[#c7471c]',
      ].join(' ')}
      type="button"
      onClick={onClick}
    >
      {icon}
      <span className="hidden lg:inline">{label}</span>
    </button>
  )
}

export function BuyerHeader({
  cartCount,
  favoritesCount,
  query,
  screen,
  user,
  onGoCart,
  onGoHome,
  onGoCatalog,
  onGoFavorites,
  onGoMessages,
  onGoProfile,
  onLoginClick,
  onLogout,
  onQueryChange,
}: BuyerHeaderProps) {
  return (
    <header className="mb-4 flex flex-wrap items-center justify-between gap-4 border-b border-[#ead2bf] bg-[#fffaf1]/95 pb-4 xl:flex-nowrap">
      <button className="flex items-center gap-3 text-left" type="button" onClick={onGoHome}>
        <span className="grid h-14 w-14 place-items-center text-[#c3431c]">
          <svg className="h-10 w-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
            />
          </svg>
        </span>
        <span>
          <span className="block font-serif text-3xl font-black leading-none text-[#4a2414] lg:text-4xl">
            Mercado Local
          </span>
          <span className="mt-1 block text-sm font-black text-[#315a2e]">
            Lo nuestro, nos hace unicos.
          </span>
        </span>
      </button>

      <label className="order-3 flex min-w-[280px] flex-1 overflow-hidden rounded-xl border border-[#e0c2ad] bg-white shadow-inner shadow-[#8c3b1a]/5 xl:order-none xl:max-w-[560px]">
        <span className="sr-only">Buscar productos</span>
        <input
          className="min-w-0 flex-1 bg-transparent px-5 py-4 text-sm font-semibold text-[#4d392d] outline-none placeholder:text-[#9e8371]"
          placeholder="Buscar productos, tiendas, categorias..."
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
        />
        <button
          className="grid w-16 place-items-center bg-[#c7471c] text-white transition hover:bg-[#9d3415]"
          type="button"
          onClick={onGoCatalog}
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </button>
      </label>

      <nav className="flex flex-wrap items-center gap-3 text-sm font-black text-[#2b160e]">
        <HeaderAction
          icon={
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
              />
            </svg>
          }
          label="Explorar categorias"
          active={screen === 'catalog'}
          onClick={onGoCatalog}
        />
        <HeaderAction
          icon={
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          }
          label="Ver mapa"
          active={screen === 'catalog'}
          onClick={onGoCatalog}
        />
        <button
          className="relative grid h-12 w-12 place-items-center rounded-xl border border-[#edd8c8] bg-white transition hover:bg-[#fff1e7]"
          type="button"
          onClick={onGoCart}
          aria-label="Ir al carrito"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
          {cartCount > 0 ? (
            <span className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-[#c7471c] text-xs text-white">
              {cartCount}
            </span>
          ) : null}
        </button>
        <button
          className="relative grid h-12 w-12 place-items-center rounded-xl border border-[#edd8c8] bg-white transition hover:bg-[#fff1e7]"
          type="button"
          onClick={onGoFavorites}
          aria-label="Ver favoritos"
        >
          <svg className="h-6 w-6" fill={favoritesCount > 0 ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
          {favoritesCount > 0 ? (
            <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-[#315a2e] text-[11px] text-white">
              {favoritesCount}
            </span>
          ) : null}
        </button>
        {user ? (
          <button
            className="relative grid h-12 w-12 place-items-center rounded-xl border border-[#edd8c8] bg-white transition hover:bg-[#fff1e7]"
            type="button"
            onClick={onGoMessages}
            aria-label="Ver mensajes"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8Z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9h8M8 13h5" />
            </svg>
          </button>
        ) : null}
        {user ? (
          <>
            <button
              className="flex items-center gap-2 rounded-full bg-[#fff1e7] px-2 py-1"
              type="button"
              onClick={onGoProfile}
            >
              <span className="grid h-11 w-11 place-items-center overflow-hidden rounded-full bg-[#4a2414]">
                {user.fotoPerfilUrl ? (
                  <img className="h-full w-full object-cover" src={user.fotoPerfilUrl} alt={user.nombres} />
                ) : (
                  <span className="text-sm font-black text-white">{getInitials(user)}</span>
                )}
              </span>
              <span className="hidden max-w-28 truncate text-sm font-black text-[#4a2414] lg:inline">
                {user.nombres}
              </span>
              <svg className="h-4 w-4 text-[#725848]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {onLogout ? (
              <button
                className="rounded-xl border border-[#e0c2ad] bg-white px-4 py-2 text-sm font-black text-[#9d3415] transition hover:bg-[#fff1e7]"
                type="button"
                onClick={onLogout}
              >
                Salir
              </button>
            ) : null}
          </>
        ) : (
          <button
            className="rounded-xl bg-[#c7471c] px-5 py-3 font-black text-white shadow-lg shadow-[#c7471c]/20 transition hover:bg-[#9d3415]"
            type="button"
            onClick={onLoginClick}
          >
            Iniciar sesion
          </button>
        )}
      </nav>
    </header>
  )
}
