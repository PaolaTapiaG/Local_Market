export type StoreSocialLink = {
  handle: string
  network: 'Facebook' | 'Instagram' | 'TikTok'
}

export type StoreProfileInfo = {
  bannerImage: string
  categories: string[]
  description: string
  email: string
  logoImage: string
  name: string
  phone: string
  socials: StoreSocialLink[]
  whatsapp: string
}

export type StoreProfileEditableField = 'name' | 'description' | 'phone' | 'whatsapp'

type StoreProfileCardProps = {
  profile: StoreProfileInfo
  onChange?: (field: StoreProfileEditableField, value: string) => void
  onSave?: () => void
  saving?: boolean
  saveMessage?: string
}

export function StoreProfileCard({
  profile,
  onChange,
  onSave,
  saving = false,
  saveMessage,
}: StoreProfileCardProps) {
  return (
    <section className="overflow-hidden rounded-[18px] border border-[#e8dccb] bg-white/95 shadow-[0_16px_36px_rgba(75,56,38,0.10)]">
      <div className="px-5 pt-5">
        <h3 className="text-lg font-black text-[#2f2118]">Informacion de la tienda</h3>
      </div>

      <div className="relative mt-4 h-44 overflow-hidden bg-[#eadcc8]">
        <img alt="" className="h-full w-full object-cover" src={profile.bannerImage} />
        <div className="absolute inset-0 bg-linear-to-t from-[#2f2118]/45 to-transparent" />
        <span className="absolute -bottom-9 left-5 grid h-24 w-24 place-items-center overflow-hidden rounded-full border-4 border-white bg-[#fff7e8] shadow-xl">
          <img alt="Logo de tienda" className="h-full w-full object-cover" src={profile.logoImage} />
        </span>
      </div>

      <div className="space-y-4 p-5 pt-12">
        <EditableField field="name" label="Nombre de la tienda" onChange={onChange} value={profile.name} strong />
        <EditableField field="description" label="Descripcion" multiline onChange={onChange} value={profile.description} />

        <div className="border-t border-[#eadcc8] pt-4">
          <p className="mb-2 text-xs font-black text-[#6f5b49]">Categorias</p>
          <div className="flex flex-wrap gap-2">
            {profile.categories.map((category) => (
              <span key={category} className="inline-flex items-center gap-2 rounded-full border border-[#e5d5bd] bg-[#f7efe3] px-3 py-2 text-sm font-bold text-[#4b3425]">
                {category}
              </span>
            ))}
          </div>
        </div>

        <div className="grid gap-3 border-t border-[#eadcc8] pt-4 sm:grid-cols-2">
          <EditableField compact field="phone" label="Telefono" onChange={onChange} value={profile.phone} />
          <EditableField compact field="whatsapp" label="WhatsApp" onChange={onChange} value={profile.whatsapp} />
        </div>

        <DisplayField label="Correo electronico" value={profile.email} />

        <div className="border-t border-[#eadcc8] pt-4">
          <p className="mb-2 text-xs font-black text-[#6f5b49]">Redes sociales</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {profile.socials.length > 0 ? (
              profile.socials.map((social) => (
                <DisplayField key={social.network} compact label={social.network} value={social.handle} />
              ))
            ) : (
              <p className="text-sm font-semibold text-[#7a6653]">Sin redes registradas</p>
            )}
          </div>
        </div>

        {onSave ? (
          <button
            className="w-full rounded-xl bg-[#cf5a2f] px-5 py-3 font-black text-white shadow-lg shadow-[#cf5a2f]/25 transition hover:bg-[#b84b27] disabled:opacity-60"
            type="button"
            onClick={onSave}
            disabled={saving}
          >
            {saving ? 'Guardando...' : 'Guardar informacion'}
          </button>
        ) : null}

        {saveMessage ? (
          <div className="rounded-xl border border-[#d4e8d5] bg-[#f4fbf1] px-4 py-3 text-sm font-semibold text-[#315a2e]">
            {saveMessage}
          </div>
        ) : null}
      </div>
    </section>
  )
}

function EditableField({
  compact = false,
  field,
  label,
  multiline = false,
  onChange,
  strong = false,
  value,
}: {
  compact?: boolean
  field: StoreProfileEditableField
  label: string
  multiline?: boolean
  onChange?: (field: StoreProfileEditableField, value: string) => void
  strong?: boolean
  value: string
}) {
  const wrapperClass = compact ? '' : 'border-t border-[#eadcc8] pt-4 first:border-t-0 first:pt-0'
  const inputClass = [
    'mt-1 w-full rounded-lg border border-[#e2cdb4] bg-white px-3 text-[#2f2118] outline-none focus:border-[#cf6a36] focus:ring-4 focus:ring-[#cf6a36]/15',
    strong ? 'h-11 text-lg font-black' : 'text-sm font-semibold',
    multiline ? 'min-h-28 py-3 leading-relaxed' : 'h-10',
  ].join(' ')

  return (
    <label className={wrapperClass}>
      <span className="text-xs font-black text-[#6f5b49]">{label}</span>
      {multiline ? (
        <textarea className={inputClass} value={value} onChange={(event) => onChange?.(field, event.target.value)} />
      ) : (
        <input className={inputClass} value={value} onChange={(event) => onChange?.(field, event.target.value)} />
      )}
    </label>
  )
}

function DisplayField({ compact = false, label, value }: { compact?: boolean; label: string; value: string }) {
  return (
    <div className={compact ? '' : 'border-t border-[#eadcc8] pt-4'}>
      <p className="text-xs font-black text-[#6f5b49]">{label}</p>
      <p className="mt-1 text-sm font-semibold leading-relaxed text-[#2f2118]">{value}</p>
    </div>
  )
}
