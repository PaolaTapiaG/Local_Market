import { Field, inputClassName } from '../ui'
import type { RegisterRequest } from '../../types/portal'
import { formatPaymentMethod } from './authViewUtils'

type SellerRegisterFieldsProps = {
  data: RegisterRequest
  onChange: <TField extends keyof RegisterRequest>(field: TField, value: RegisterRequest[TField]) => void
}

export function SellerRegisterFields({ data, onChange }: SellerRegisterFieldsProps) {
  function togglePayment(methodName: string) {
    const currentMethods = (data.tiposPagoAceptados ?? '').split(',').map((method) => method.trim()).filter(Boolean)
    const nextMethods = currentMethods.includes(methodName)
      ? currentMethods.filter((method) => method !== methodName)
      : [...currentMethods, methodName]

    onChange('tiposPagoAceptados', nextMethods.join(', '))
  }

  return (
    <div className="grid gap-4 rounded-2xl border border-purple-100 bg-purple-50/70 p-4">
      <div className="grid gap-3 md:grid-cols-2">
        <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
          <input checked={data.vendedorConTienda} type="checkbox" onChange={(event) => onChange('vendedorConTienda', event.target.checked)} />
          Tengo tienda o punto fijo
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
          <input checked={data.entregaDomicilio} type="checkbox" onChange={(event) => onChange('entregaDomicilio', event.target.checked)} />
          Ofrezco entrega a domicilio
        </label>
      </div>
      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
        <input checked={data.recojoEnTienda} type="checkbox" onChange={(event) => onChange('recojoEnTienda', event.target.checked)} />
        El comprador puede recoger el producto
      </label>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Nombre comercial" htmlFor="register-store">
          <input id="register-store" className={inputClassName} value={data.nombreTienda} onChange={(event) => onChange('nombreTienda', event.target.value)} />
        </Field>
        <Field label="Zona o direccion" htmlFor="register-address">
          <input id="register-address" className={inputClassName} value={data.direccionTexto} onChange={(event) => onChange('direccionTexto', event.target.value)} />
        </Field>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Horarios de entrega" htmlFor="register-hours">
          <input id="register-hours" className={inputClassName} value={data.horariosEntrega} onChange={(event) => onChange('horariosEntrega', event.target.value)} />
        </Field>
        <PaymentOptions selected={data.tiposPagoAceptados ?? ''} onToggle={togglePayment} />
      </div>
      <Field label="Descripcion de la tienda o actividad" htmlFor="register-description">
        <textarea
          id="register-description"
          className={inputClassName}
          value={data.descripcionTienda}
          onChange={(event) => onChange('descripcionTienda', event.target.value)}
          rows={3}
        />
      </Field>
    </div>
  )
}

function PaymentOptions({ selected, onToggle }: { selected: string; onToggle: (method: string) => void }) {
  return (
    <div>
      <span className="block font-semibold text-gray-800">Pagos aceptados</span>
      <div className="mt-2 grid gap-2">
        {['QR LOCAL', 'EFECTIVO CONTRA ENTREGA'].map((method) => (
          <label key={method} className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 ring-1 ring-purple-100">
            <input checked={selected.includes(method)} type="checkbox" onChange={() => onToggle(method)} />
            {formatPaymentMethod(method)}
          </label>
        ))}
      </div>
    </div>
  )
}
