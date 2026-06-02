import { SellerIcon } from './SellerIcon'

export type ScheduleDay = {
  active: boolean
  day: string
  hours: string
}

export type StoreScheduleInfo = {
  coverage: string
  pickup: string
  schedule: ScheduleDay[]
}

type ScheduleCardProps = {
  info: StoreScheduleInfo
  onDeliveryChange?: (active: boolean) => void
  onPickupChange?: (active: boolean) => void
  onSave?: () => void
  onScheduleChange?: (hours: string) => void
  saving?: boolean
}

export function ScheduleCard({
  info,
  onDeliveryChange,
  onPickupChange,
  onSave,
  onScheduleChange,
  saving = false,
}: ScheduleCardProps) {
  const hours = info.schedule[0]?.hours === 'No registrado' ? '' : info.schedule[0]?.hours ?? ''
  const deliveryActive = info.coverage === 'Entrega a domicilio registrada'
  const pickupActive = info.pickup === 'Recojo coordinado con el vendedor'

  return (
    <section className="rounded-[18px] border border-[#e8dccb] bg-white/95 shadow-[0_16px_36px_rgba(75,56,38,0.10)]">
      <div className="flex items-center gap-3 border-b border-[#eadcc8] px-5 py-4">
        <SellerIcon className="h-5 w-5 text-[#7a4b21]" name="calendar" />
        <h3 className="text-lg font-black text-[#2f2118]">Horarios y disponibilidad</h3>
      </div>

      <div className="space-y-4 p-5">
        <label>
          <span className="mb-2 block text-sm font-black text-[#4b3425]">Horario general</span>
          <input
            className="h-11 w-full rounded-lg border border-[#e2cdb4] bg-white px-3 text-sm font-semibold text-[#3f2b1f] outline-none focus:border-[#cf6a36] focus:ring-4 focus:ring-[#cf6a36]/15"
            placeholder="Lunes a sabado, 09:00 a 18:00"
            value={hours}
            onChange={(event) => onScheduleChange?.(event.target.value)}
          />
        </label>

        <div className="space-y-3">
          {info.schedule.map((item) => (
            <ScheduleRow key={item.day} item={item} onScheduleChange={onScheduleChange} />
          ))}
        </div>

        <ToggleBlock
          active={deliveryActive}
          icon="cart"
          label="Cobertura de entrega"
          value={info.coverage}
          onChange={onDeliveryChange}
        />
        <ToggleBlock
          active={pickupActive}
          icon="store"
          label="Retiro en tienda"
          value={info.pickup}
          onChange={onPickupChange}
        />

        {onSave ? (
          <button
            className="w-full rounded-xl border border-[#cf5a2f] bg-white px-5 py-3 font-black text-[#cf5a2f] transition hover:bg-[#fff0e8] disabled:opacity-60"
            type="button"
            onClick={onSave}
            disabled={saving}
          >
            {saving ? 'Guardando...' : 'Guardar horarios'}
          </button>
        ) : null}
      </div>
    </section>
  )
}

function ScheduleRow({
  item,
  onScheduleChange,
}: {
  item: ScheduleDay
  onScheduleChange?: (hours: string) => void
}) {
  return (
    <div className="grid grid-cols-[52px_1fr] items-center gap-3 text-sm font-bold text-[#3f2b1f]">
      <span>{item.day}</span>
      <input
        className="h-10 rounded-lg border border-[#e2cdb4] bg-white px-3 text-sm font-semibold text-[#3f2b1f] outline-none focus:border-[#cf6a36] focus:ring-4 focus:ring-[#cf6a36]/15"
        value={item.active ? item.hours : ''}
        onChange={(event) => onScheduleChange?.(event.target.value)}
      />
    </div>
  )
}

function ToggleBlock({
  active,
  icon,
  label,
  onChange,
  value,
}: {
  active: boolean
  icon: 'cart' | 'store'
  label: string
  onChange?: (active: boolean) => void
  value: string
}) {
  return (
    <label className="flex items-start gap-3 rounded-xl border border-[#eadcc8] bg-[#fffaf2] p-4">
      <SellerIcon className="mt-0.5 h-6 w-6 shrink-0 text-[#7a4b21]" name={icon} />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-black text-[#4b3425]">{label}</span>
        <span className="mt-1 block text-sm font-semibold leading-relaxed text-[#5f4c3a]">{value}</span>
      </span>
      <input
        checked={active}
        className="mt-1 h-5 w-5 accent-[#cf5a2f]"
        type="checkbox"
        onChange={(event) => onChange?.(event.target.checked)}
      />
    </label>
  )
}
