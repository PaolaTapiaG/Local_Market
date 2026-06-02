import type { RolPortal } from './portalEntities'

export type AuthUser = {
  idUsuario: number
  nombres: string
  apellidos?: string
  email: string
  telefono?: string
  fotoPerfilUrl?: string
  estado: string
  rolActivo: RolPortal
  roles: RolPortal[]
}

export type AuthResponse = {
  token: string
  fechaExpiracion: string
  usuario: AuthUser
}

export type LoginRequest = {
  email: string
  password: string
}

export type RegisterRequest = {
  nombres: string
  apellidos?: string
  email: string
  telefono?: string
  fotoPerfilUrl?: string
  password: string
  rol: 'CLIENTE' | 'VENDEDOR'
  vendedorConTienda: boolean
  nombreTienda?: string
  descripcionTienda?: string
  direccionTexto?: string
  ciudad?: string
  departamento?: string
  latitud?: number
  longitud?: number
  horariosEntrega?: string
  tiposPagoAceptados?: string
  entregaDomicilio: boolean
  recojoEnTienda: boolean
}
