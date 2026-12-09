import { useEffect, useState } from 'react'
import { AUTH_STORAGE_KEY } from './useLogin'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'

function leerSesion() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

/**
 * Usuario autenticado (UsuarioResponse) obtenido con Bearer JWT.
 * Devuelve { usuario, cargando, error }.
 */
export function useUsuario() {
  const [usuario, setUsuario] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let activo = true
    const session = leerSesion()
    if (!session?.usuario?.id || !session?.token) {
      setError('Debés iniciar sesión para ver tu perfil.')
      setCargando(false)
      return
    }

    fetch(`${API_BASE_URL}/usuarios/${session.usuario.id}`, {
      headers: {
        Authorization: `Bearer ${session.token}`,
      },
    })
      .then((res) => {
        if (res.status === 401) {
          localStorage.removeItem(AUTH_STORAGE_KEY)
          throw new Error('Tu sesión expiró. Iniciá sesión nuevamente.')
        }
        if (!res.ok) throw new Error(`Error ${res.status} al cargar el perfil`)
        return res.json()
      })
      .then((data) => activo && setUsuario(data))
      .catch((err) => activo && setError(err.message))
      .finally(() => activo && setCargando(false))

    return () => {
      activo = false
    }
  }, [])

  return { usuario, cargando, error }
}
