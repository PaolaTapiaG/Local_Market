import { useState, type FormEvent } from 'react'
import { SellerIcon } from './SellerIcon'

type SellerHeaderProps = {
  onNotificationsClick: () => void
  onMessagesClick: () => void
  onHelpClick: () => void
  onSearch?: (query: string) => void
  sellerName?: string
  notificationsCount?: number
  messagesCount?: number
}

export function SellerHeader({
  onNotificationsClick,
  onMessagesClick,
  onHelpClick,
  onSearch,
  sellerName = 'Vendedor',
  notificationsCount = 0,
  messagesCount = 0,
}: SellerHeaderProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const initial = sellerName.trim().charAt(0).toUpperCase() || 'V'

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = searchQuery.trim()
    if (query) {
      onSearch?.(query)
    }
  }

  return (
    <header className="sticky top-0 z-20 border-b border-[#eadcc8] bg-[#fbf4e8]/95 px-5 py-5 shadow-sm backdrop-blur xl:px-8">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <p className="hidden text-lg font-semibold italic text-[#53602f] xl:block">
          Lo nuestro, nos hace unicos.
        </p>

        <div className="flex min-w-0 flex-1 flex-col gap-4 lg:flex-row lg:items-center lg:justify-end">
          <form className="relative w-full max-w-xl" role="search" onSubmit={handleSearch}>
            <label className="sr-only" htmlFor="seller-search">
              Buscar
            </label>
            <input
              className="h-14 w-full rounded-full border border-[#e2cdb4] bg-white px-6 pr-16 text-sm font-medium text-[#3f2b1f] shadow-sm outline-none transition placeholder:text-[#9b8874] focus:border-[#cf6a36] focus:ring-4 focus:ring-[#cf6a36]/15"
              id="seller-search"
              placeholder="Buscar productos, categorias, pedidos o clientes..."
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
            <button
              aria-label="Buscar"
              className="absolute right-2 top-2 grid h-10 w-10 place-items-center rounded-full bg-[#cf5a2f] text-white shadow-md shadow-[#cf5a2f]/30 transition hover:bg-[#b84b27]"
              type="submit"
            >
              <SellerIcon className="h-5 w-5" name="search" />
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-end gap-4">
            <HeaderAction
              count={notificationsCount}
              icon="bell"
              label="Notificaciones"
              onClick={onNotificationsClick}
            />
            <HeaderAction
              count={messagesCount}
              icon="message"
              label="Mensajes"
              onClick={onMessagesClick}
            />
            <button
              className="grid gap-1 text-center text-xs font-semibold text-[#4b3425]"
              type="button"
              onClick={onHelpClick}
            >
              <span className="mx-auto grid h-7 w-7 place-items-center rounded-full text-[#4b3425]">
                <SellerIcon className="h-6 w-6" name="help" />
              </span>
              Ayuda
            </button>
            <button className="flex items-center gap-3 rounded-full px-1 py-1 transition hover:bg-[#efe0ca]" type="button">
              <span className="grid h-12 w-12 place-items-center overflow-hidden rounded-full bg-[#d9a064] text-lg font-black text-[#3f2b1f]">
                {initial}
              </span>
              <span className="text-left">
                <span className="block max-w-36 truncate text-sm font-black text-[#3f2b1f]">Hola, {sellerName}</span>
                <span className="block text-xs font-semibold text-[#6f5b49]">Vendedor</span>
              </span>
              <SellerIcon className="h-4 w-4 text-[#3f2b1f]" name="chevron-right" />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

function HeaderAction({
  count,
  icon,
  label,
  onClick,
}: {
  count: number
  icon: 'bell' | 'message'
  label: string
  onClick: () => void
}) {
  return (
    <button
      className="grid gap-1 text-center text-xs font-semibold text-[#4b3425]"
      type="button"
      onClick={onClick}
    >
      <span className="relative mx-auto grid h-7 w-7 place-items-center">
        <SellerIcon className="h-6 w-6" name={icon} />
        <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-[#cf5a2f] px-1 text-[11px] font-black text-white">
          {count}
        </span>
      </span>
      {label}
    </button>
  )
}
