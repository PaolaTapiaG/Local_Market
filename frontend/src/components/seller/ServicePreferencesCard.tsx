import { SellerIcon } from './SellerIcon'

export type ServicePreferences = {
  channels: string[]
  language: string
  responseTarget: string
}

type ServicePreferencesCardProps = {
  preferences: ServicePreferences
}

export function ServicePreferencesCard({ preferences }: ServicePreferencesCardProps) {
  return (
    <section className="rounded-[18px] border border-[#e8dccb] bg-white/95 p-5 shadow-[0_16px_36px_rgba(75,56,38,0.10)]">
      <div className="mb-4 flex items-center gap-3">
        <SellerIcon className="h-5 w-5 text-[#7a4b21]" name="user" />
        <h3 className="text-lg font-black text-[#2f2118]">Preferencias de atención</h3>
      </div>

      <div className="space-y-5">
        <label className="grid gap-2">
          <span className="text-sm font-black text-[#4b3425]">Idioma de atención</span>
          <select
            className="h-12 rounded-xl border border-[#e2cdb4] bg-white px-4 text-sm font-black text-[#3f2b1f] outline-none focus:border-[#cf6a36] focus:ring-4 focus:ring-[#cf6a36]/15"
            defaultValue={preferences.language}
          >
            <option>{preferences.language}</option>
          </select>
        </label>

        <div className="border-t border-[#eadcc8] pt-4">
          <p className="mb-3 text-sm font-black text-[#4b3425]">Canales de contacto activos</p>
          <div className="space-y-2">
            {preferences.channels.map((channel) => (
              <label key={channel} className="flex items-center gap-3 text-sm font-semibold text-[#3f2b1f]">
                <span className="grid h-5 w-5 place-items-center rounded border border-[#8a9a4a] bg-[#f5f8e7] text-[#53602f]">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#8a9a4a]" />
                </span>
                {channel}
              </label>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[#eadcc8] pt-4 text-sm">
          <span className="font-black text-[#4b3425]">Tiempo de respuesta objetivo</span>
          <span className="font-semibold text-[#3f2b1f]">{preferences.responseTarget}</span>
          <button className="rounded-lg p-1.5 text-[#7a6653] transition hover:bg-[#f1e5d5]" type="button" aria-label="Editar tiempo de respuesta">
            <SellerIcon className="h-4 w-4" name="edit" />
          </button>
        </div>
      </div>
    </section>
  )
}
