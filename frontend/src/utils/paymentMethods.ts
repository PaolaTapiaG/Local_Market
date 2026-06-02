import type { MetodoPago } from '../types/portal'

export type MetodoPagoVisual = {
  idMetodoPago?: number
  codigo: 'QR' | 'EFECTIVO'
  nombre: string
}

export function getMetodosPagoPrincipales(methods: MetodoPago[]): MetodoPagoVisual[] {
  const activeMethods = methods.filter((method) => method.estado === 'ACTIVO')

  const principalMethods: MetodoPagoVisual[] = [
    {
      codigo: 'QR',
      nombre: 'QR local',
      idMetodoPago: findMethodId(activeMethods, ['QR']),
    },
    {
      codigo: 'EFECTIVO',
      nombre: 'Efectivo',
      idMetodoPago: findMethodId(activeMethods, ['EFECTIVO']),
    },
  ]

  return principalMethods.filter((method) => method.idMetodoPago !== undefined)
}

function findMethodId(methods: MetodoPago[], keywords: string[]) {
  return methods.find((method) =>
    keywords.every((keyword) => method.nombreMetodo.toUpperCase().includes(keyword)),
  )?.idMetodoPago
}
