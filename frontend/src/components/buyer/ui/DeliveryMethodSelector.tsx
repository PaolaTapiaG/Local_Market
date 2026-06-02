import type { ReactNode } from 'react'
import { formatBs } from '../utils'

export type BuyerDeliveryMethod = 'delivery' | 'pickup' | 'standard' | 'store-pickup'

type DeliveryOption = {
  id: BuyerDeliveryMethod
  title: string
  description: string
  cost: number
  icon: ReactNode
}

interface DeliveryMethodSelectorProps {
  options: DeliveryOption[]
  selected: BuyerDeliveryMethod
  onSelect: (value: BuyerDeliveryMethod) => void
  compact?: boolean
}

export function DeliveryMethodSelector({
  options,
  selected,
  onSelect,
  compact = false,
}: DeliveryMethodSelectorProps) {
  return (
    <div className={compact ? 'space-y-3' : 'grid gap-3 md:grid-cols-2'}>
      {options.map((option) => {
        const active = selected === option.id

        return (
          <button
            key={option.id}
            className={[
              'flex items-center gap-4 rounded-xl border p-4 text-left transition',
              active
                ? 'border-[#c7471c] bg-[#fff7f1] shadow-sm shadow-[#c7471c]/10'
                : 'border-[#ead2bf] bg-white hover:border-[#d4652f] hover:bg-[#fffaf5]',
            ].join(' ')}
            type="button"
            onClick={() => onSelect(option.id)}
          >
            <span
              className={[
                'grid h-5 w-5 place-items-center rounded-full border',
                active ? 'border-[#c7471c]' : 'border-[#d8c1ae]',
              ].join(' ')}
            >
              {active ? <span className="h-2.5 w-2.5 rounded-full bg-[#c7471c]" /> : null}
            </span>
            <span className="grid h-10 w-10 place-items-center text-[#8a3f21]">
              {option.icon}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-black text-[#2b160e]">{option.title}</span>
              <span className="mt-1 block text-xs font-semibold leading-5 text-[#725848]">
                {option.description}
              </span>
            </span>
            <span className="shrink-0 text-sm font-black text-[#2b160e]">
              {option.cost === 0 ? 'Gratis' : formatBs(option.cost)}
            </span>
          </button>
        )
      })}
    </div>
  )
}
