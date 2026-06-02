export function MarketplaceHeader() {
  return (
    <header className="border-b border-orange-200/40 bg-white/80 backdrop-blur-md sticky top-0 z-50">
      <div className="mx-auto max-w-7xl px-5 py-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-linear-to-r from-orange-600 to-orange-700">
              <span className="text-sm font-bold text-white">🛒</span>
            </div>
            <h1 className="text-xl font-bold text-gray-900">Mercado Local</h1>
          </div>
        </div>
      </div>
    </header>
  )
}
