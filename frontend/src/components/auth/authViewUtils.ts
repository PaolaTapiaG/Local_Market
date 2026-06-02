import type { RegisterRequest } from '../../types/portal'

export const initialRegister: RegisterRequest = {
  nombres: '',
  apellidos: '',
  email: '',
  telefono: '',
  fotoPerfilUrl: '',
  password: '',
  rol: 'CLIENTE',
  vendedorConTienda: true,
  nombreTienda: '',
  descripcionTienda: '',
  direccionTexto: '',
  ciudad: 'Tarija',
  departamento: 'Tarija',
  latitud: -21.5355,
  longitud: -64.7296,
  horariosEntrega: 'Lunes a sabado, 09:00 a 18:00',
  tiposPagoAceptados: 'QR LOCAL, EFECTIVO CONTRA ENTREGA',
  entregaDomicilio: true,
  recojoEnTienda: true,
}

export function formatPaymentMethod(value: string) {
  return value.toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase())
}

export function tabClassName(active: boolean) {
  return active
    ? 'rounded-xl bg-white px-4 py-3 text-sm font-black text-purple-700 shadow-sm'
    : 'rounded-xl px-4 py-3 text-sm font-black text-gray-500 transition hover:text-purple-700'
}

export function roleButtonClassName(active: boolean) {
  return active
    ? 'rounded-2xl border-2 border-purple-600 bg-white px-4 py-4 text-left font-black text-purple-700 shadow-lg shadow-purple-900/10'
    : 'rounded-2xl border border-purple-100 bg-white px-4 py-4 text-left font-black text-gray-600 transition hover:border-purple-300'
}
