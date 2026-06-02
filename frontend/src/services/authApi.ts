import type { AuthResponse, LoginRequest, RegisterRequest } from '../types/portal'
import { apiBaseUrl, ensureOk, jsonHeaders } from './apiClient'

export async function iniciarSesion(payload: LoginRequest) {
  const response = await fetch(`${apiBaseUrl}/auth/login`, {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })

  await ensureOk(response, 'No se pudo iniciar sesion.')
  return (await response.json()) as AuthResponse
}

export async function registrarUsuario(payload: RegisterRequest) {
  const response = await fetch(`${apiBaseUrl}/auth/register`, {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })

  await ensureOk(response, 'No se pudo registrar el usuario.')
  return (await response.json()) as AuthResponse
}

export async function cerrarSesion(token: string) {
  await fetch(`${apiBaseUrl}/auth/logout`, {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify({ token }),
  })
}
