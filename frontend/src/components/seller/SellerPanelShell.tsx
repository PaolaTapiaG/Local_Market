import type { ReactNode } from 'react'
import { SellerHeader } from './SellerHeader'
import { SellerSidebar, type SellerPanelView } from './SellerSidebar'

type SellerPanelShellProps = {
  activeView: SellerPanelView
  children: ReactNode
  onLogout: () => void
  onNavigate: (view: SellerPanelView) => void
  onSearch?: (query: string) => void
  sellerName?: string
  notificationsCount?: number
  messagesCount?: number
}

export function SellerPanelShell({
  activeView,
  children,
  onLogout,
  onNavigate,
  onSearch,
  sellerName,
  notificationsCount = 0,
  messagesCount = 0,
}: SellerPanelShellProps) {
  return (
    <div className="min-h-screen bg-[#f7efe3] text-[#3f2b1f]">
      <div className="grid min-h-screen lg:grid-cols-[290px_minmax(0,1fr)]">
        <SellerSidebar activeView={activeView} onLogout={onLogout} onNavigate={onNavigate} />
        <div className="min-w-0">
          <SellerHeader
            onNotificationsClick={() => onNavigate('pedidos')}
            onMessagesClick={() => onNavigate('mensajes')}
            onHelpClick={() => onNavigate('configuracion')}
            onSearch={onSearch}
            sellerName={sellerName}
            notificationsCount={notificationsCount}
            messagesCount={messagesCount}
          />
          {children}
        </div>
      </div>
    </div>
  )
}
