import { Badge } from './ui'

export function EncabezadoMarketplace() {
  return (
    <header className="border-b border-purple-200/40 bg-white/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-5 py-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-linear-to-r from-purple-600 to-purple-700">
              <span className="text-sm font-bold text-white">LM</span>
            </div>
            <h1 className="text-xl font-bold text-gray-900">LocalMarket</h1>
          </div>
          <Badge variant="purple">Beta</Badge>
        </div>
      </div>
    </header>
  )
}

export const MarketplaceHeader = EncabezadoMarketplace
