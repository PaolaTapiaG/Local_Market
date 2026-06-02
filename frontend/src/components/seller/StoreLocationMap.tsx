import { SellerIcon } from './SellerIcon'
import { LocationPickerMap } from '../LocationPickerMap'

export type StoreLocationInfo = {
  address: string
  latitude: string
  longitude: string
  reference: string
  serviceZone: string
}

export type StoreLocationField = keyof StoreLocationInfo

type StoreLocationMapProps = {
  location: StoreLocationInfo
  onLocationChange: (location: { latitud: number; longitud: number }) => void
  onTextChange: (field: StoreLocationField, value: string) => void
  onSaveLocation: () => void
  saving?: boolean
  saveMessage?: string
}

export function StoreLocationMap({
  location,
  onLocationChange,
  onTextChange,
  onSaveLocation,
  saving = false,
  saveMessage,
}: StoreLocationMapProps) {
  const latitude = Number(location.latitude) || -21.5355
  const longitude = Number(location.longitude) || -64.7296

  return (
    <section className="rounded-[18px] border border-[#e8dccb] bg-white/95 p-5 shadow-[0_16px_36px_rgba(75,56,38,0.10)]">
      <div className="mb-4 flex items-center gap-3">
        <SellerIcon className="h-5 w-5 text-[#7a4b21]" name="map-pin" />
        <h3 className="text-lg font-black text-[#2f2118]">Ubicacion de la tienda</h3>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#eadcc8] bg-[#f8f5ee]">
        <LocationPickerMap
          latitud={latitude}
          longitud={longitude}
          onChange={({ latitud, longitud }) => onLocationChange({ latitud, longitud })}
        />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <EditableField field="latitude" label="Latitud" value={location.latitude} onTextChange={onTextChange} />
        <EditableField field="longitude" label="Longitud" value={location.longitude} onTextChange={onTextChange} />
        <EditableField field="address" label="Direccion" value={location.address} wide onTextChange={onTextChange} />
        <EditableField field="reference" label="Referencia" value={location.reference} wide onTextChange={onTextChange} />
        <div>
          <label className="text-xs font-black text-[#6f5b49]" htmlFor="service-zone">Zona de servicio</label>
          <select
            className="mt-1 h-11 w-full rounded-lg border border-[#e2cdb4] bg-white px-3 text-sm font-black text-[#3f2b1f] outline-none focus:border-[#cf6a36] focus:ring-4 focus:ring-[#cf6a36]/15"
            id="service-zone"
            value={location.serviceZone}
            onChange={(event) => onTextChange('serviceZone', event.target.value)}
          >
            <option>Tarija</option>
            <option>Cercado</option>
            <option>San Lorenzo</option>
            <option>El Valle</option>
          </select>
          <p className="mt-1 text-xs font-semibold text-[#8a7761]">Radio maximo de entrega</p>
        </div>
        <div className="flex items-end">
          <button
            className="h-12 w-full rounded-xl bg-[#cf5a2f] px-5 font-black text-white shadow-lg shadow-[#cf5a2f]/25 transition hover:bg-[#b84b27] disabled:opacity-60"
            type="button"
            onClick={onSaveLocation}
            disabled={saving}
          >
            {saving ? 'Guardando...' : 'Guardar ubicacion'}
          </button>
        </div>
      </div>

      {saveMessage ? (
        <div className="mt-4 rounded-xl border border-[#d4e8d5] bg-[#f4fbf1] px-4 py-3 text-sm font-semibold text-[#315a2e]">
          {saveMessage}
        </div>
      ) : null}
    </section>
  )
}

function EditableField({
  field,
  label,
  onTextChange,
  value,
  wide = false,
}: {
  field: StoreLocationField
  label: string
  onTextChange: (field: StoreLocationField, value: string) => void
  value: string
  wide?: boolean
}) {
  return (
    <label className={wide ? 'sm:col-span-2' : ''}>
      <span className="text-xs font-black text-[#6f5b49]">{label}</span>
      <input
        className="mt-1 h-11 w-full rounded-lg border border-[#e2cdb4] bg-white px-3 text-sm font-semibold text-[#3f2b1f] outline-none focus:border-[#cf6a36] focus:ring-4 focus:ring-[#cf6a36]/15"
        value={value}
        onChange={(event) => onTextChange(field, event.target.value)}
      />
    </label>
  )
}
