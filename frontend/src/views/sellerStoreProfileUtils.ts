import type {
  AuthUser,
  GuardarPerfilVendedorRequest,
  Tienda,
} from '../types/portal'
import type {
  DeliveryPolicy,
  StoreLocationInfo,
  StoreProfileInfo,
} from '../components/seller'

export type StoreProfileForm = {
  name: string
  description: string
  delivery: boolean
  phone: string
  pickup: boolean
  schedule: string
  whatsapp: string
}

export function buildProfileForm(store: Tienda, user: AuthUser): StoreProfileForm {
  const meta = getStoreProfileMeta(store.descripcion)

  return {
    description: meta.description || 'Sin descripcion registrada.',
    delivery: meta.delivery,
    name: store.nombreTienda,
    pickup: meta.pickup,
    phone: store.telefonoContacto ?? user.telefono ?? '',
    schedule: meta.schedule ?? '',
    whatsapp: store.telefonoContacto ?? user.telefono ?? '',
  }
}

export function buildLocationInfo(store: Tienda): StoreLocationInfo {
  return {
    address: store.direccionTexto,
    latitude: String(store.latitud),
    longitude: String(store.longitud),
    reference: `${store.ciudad}, ${store.departamento ?? 'Tarija'}`,
    serviceZone: store.ciudad || 'Tarija',
  }
}

export function buildStoreProfileInfo(
  form: StoreProfileForm,
  user: AuthUser,
  productCount: number,
  rating: number,
  reviewCount: number,
): StoreProfileInfo {
  return {
    bannerImage: '/productos/hero-artesanal.png',
    categories: [
      `${productCount} producto(s)`,
      rating > 0 ? `${rating.toFixed(1)} / 5 (${reviewCount} resenas)` : 'Sin resenas',
    ],
    description: form.description,
    email: user.email,
    logoImage: '/productos/sin-imagen.svg',
    name: form.name,
    phone: form.phone,
    socials: [],
    whatsapp: form.whatsapp || form.phone,
  }
}

export function buildScheduleInfo(form: StoreProfileForm) {
  const scheduleText = form.schedule || 'No registrado'

  return {
    coverage: form.delivery
      ? 'Entrega a domicilio registrada'
      : 'Sin entrega a domicilio registrada',
    pickup: form.pickup
      ? 'Recojo coordinado con el vendedor'
      : 'Sin recojo registrado',
    schedule: ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom'].map((day) => ({
      active: scheduleText !== 'No registrado',
      day,
      hours: scheduleText,
    })),
  }
}

export function buildDeliveryPolicies(store: Tienda): DeliveryPolicy[] {
  return [
    { label: 'Ciudad', value: store.ciudad },
    { label: 'Departamento', value: store.departamento ?? 'Tarija' },
    { label: 'Estado', value: store.estado },
  ]
}

export function buildProfileSavePayload(
  user: AuthUser,
  store: Tienda,
  form: StoreProfileForm,
  location: StoreLocationInfo,
): GuardarPerfilVendedorRequest {
  const reference = parseLocationReference(location.reference, store)

  return {
    ciudad: reference.city,
    departamento: reference.department,
    descripcionTienda: form.description,
    direccionTexto: location.address || store.direccionTexto,
    entregaDomicilio: form.delivery,
    horariosEntrega: form.schedule,
    idTienda: store.idTienda,
    idUsuario: user.idUsuario,
    latitud: Number(location.latitude),
    longitud: Number(location.longitude),
    nombreTienda: form.name || store.nombreTienda,
    qrPagoUrl: store.qrPagoUrl,
    recojoEnTienda: form.pickup,
    telefonoContacto: form.phone || form.whatsapp || user.telefono,
    tiposPagoAceptados: getStoreProfileMeta(store.descripcion).payments,
    vendedorConTienda: true,
  }
}

export function hasValidCoordinates(location: StoreLocationInfo) {
  return location.latitude.trim() !== '' &&
    location.longitude.trim() !== '' &&
    Number.isFinite(Number(location.latitude)) &&
    Number.isFinite(Number(location.longitude))
}

function parseLocationReference(reference: string, store: Tienda) {
  const [city, department] = reference.split(',').map((item) => item.trim()).filter(Boolean)

  return {
    city: city || store.ciudad || locationFallback,
    department: department || store.departamento || locationFallback,
  }
}

const locationFallback = 'Tarija'

function getStoreProfileMeta(description?: string) {
  const sections = (description ?? '').split('|').map((part) => part.trim()).filter(Boolean)
  const schedule = sections.find((part) => /^Horarios:/i.test(part))?.replace(/^Horarios:\s*/i, '')
  const payments = sections.find((part) => /^Pagos aceptados:/i.test(part))?.replace(/^Pagos aceptados:\s*/i, '')

  return {
    delivery: sections.some((part) => part === 'Entrega a domicilio'),
    description: sections
      .filter((part) => !/^Horarios:/i.test(part))
      .filter((part) => !/^Pagos aceptados:/i.test(part))
      .filter((part) => part !== 'Entrega a domicilio' && !part.startsWith('Recojo'))
      .join(' | '),
    payments,
    pickup: sections.some((part) => part.startsWith('Recojo')),
    schedule,
  }
}
