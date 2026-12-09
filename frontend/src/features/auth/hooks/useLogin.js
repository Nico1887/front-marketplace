import { useState } from 'react'

export const AUTH_STORAGE_KEY = 'marketplace_auth_session'
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'

/**
 * Ejecuta POST /api/auth/login contra el backend, persiste la sesión + JWT
 * en localStorage y expone { iniciarSesion, enviando, error }.
 */
export function useLogin() {
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState(null)

  const iniciarSesion = async ({ email, password }) => {
    setEnviando(true)
    setError(null)
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        const errResponse = data?.message
          ? data
          : { message: `Error ${res.status} al iniciar sesión`, validationErrors: {} }
        setError(errResponse)
        return { ok: false, error: errResponse }
      }
      localStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify({ usuario: data, token: data?.token ?? null })
      )
      return { ok: true, usuario: data }
    } catch (err) {
      const errResponse = { message: err.message || 'No se pudo conectar con el servidor.', validationErrors: {} }
      setError(errResponse)
      return { ok: false, error: errResponse }
    } finally {
      setEnviando(false)
    }
  }

  return { iniciarSesion, enviando, error }
}
