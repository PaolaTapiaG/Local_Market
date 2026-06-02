import { useEffect, useState } from 'react'
import { cerrarSesion, iniciarSesion, registrarUsuario } from '../services/api'
import type { AuthResponse, LoginRequest, RegisterRequest } from '../types/portal'

const storageKey = 'marketplace_artesanias_session'

export function useAuth() {
  const [session, setSession] = useState<AuthResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const saved = window.localStorage.getItem(storageKey)
    if (saved) {
      setSession(JSON.parse(saved) as AuthResponse)
    }
    setLoading(false)
  }, [])

  async function login(payload: LoginRequest) {
    const response = await iniciarSesion(payload)
    persistSession(response)
    return response
  }

  async function register(payload: RegisterRequest) {
    const response = await registrarUsuario(payload)
    persistSession(response)
    return response
  }

  async function logout() {
    if (session?.token) {
      await cerrarSesion(session.token)
    }
    window.localStorage.removeItem(storageKey)
    setSession(null)
  }

  function persistSession(response: AuthResponse) {
    window.localStorage.setItem(storageKey, JSON.stringify(response))
    setSession(response)
  }

  return {
    session,
    loading,
    login,
    register,
    logout,
  }
}
