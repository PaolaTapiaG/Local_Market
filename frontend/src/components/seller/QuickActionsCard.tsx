import { SellerIcon, type SellerIconName } from './SellerIcon'
import type { SellerPanelView } from './SellerSidebar'

export type QuickAction = {
  icon: SellerIconName
  label: string
  primary?: boolean
  view: SellerPanelView
}

type QuickActionsCardProps = {
  actions: QuickAction[]
  onAction: (action: QuickAction) => void
}

export function QuickActionsCard({ actions, onAction }: QuickActionsCardProps) {
  return (
    <section className="min-w-0 rounded-[18px] border border-[#e8dccb] bg-white/95 p-5 shadow-[0_16px_36px_rgba(75,56,38,0.10)]">
      <h3 className="mb-4 text-lg font-black text-[#2f2118]">Acciones rapidas</h3>
      <div className="grid gap-3">
        {actions.map((action) => (
          <button
            key={action.label}
            className={[
              'flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-black transition',
              action.primary
                ? 'border-[#cf5a2f] bg-[#cf5a2f] text-white shadow-lg shadow-[#cf5a2f]/25 hover:bg-[#b84b27]'
                : 'border-[#eadcc8] bg-[#fffaf2] text-[#4b3425] hover:border-[#cf5a2f]/50 hover:text-[#cf5a2f]',
            ].join(' ')}
            type="button"
            onClick={() => onAction(action)}
          >
            <span className="flex items-center gap-3">
              <SellerIcon className="h-5 w-5" name={action.icon} />
              {action.label}
            </span>
            <SellerIcon className="h-4 w-4" name="chevron-right" />
          </button>
        ))}
      </div>
    </section>
  )
}
