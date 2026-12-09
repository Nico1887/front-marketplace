import axios from 'axios';

/**
 * Clave utilizada en localStorage para persistir la sesión del usuario autenticado.
 */
export const AUTH_STORAGE_KEY = 'marketplace_auth_session';

/**
 * URL base del backend configurada por variable de entorno.
 * Por defecto apunta al backend local de Spring Boot (context-path: /api).
 */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

/**
 * Instancia centralizada de Axios para todas las peticiones HTTP del Marketplace.
 * Evita URLs hardcodeadas y concentra headers comunes e interceptores.
 */
export const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Lee la sesión persistida en localStorage de forma segura.
 */
export function getStoredSession() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Interceptor de request:
 * Adjunta automáticamente las credenciales de sesión cuando existe un usuario logueado:
 * - X-Usuario-Id: requerido por ProductoController y CarritoController en el backend.
 * - Authorization Bearer: soporte preparado para token JWT si el backend lo provee.
 */
axiosClient.interceptors.request.use(
  (config) => {
    const session = getStoredSession();
    if (session?.usuario?.id) {
      if (typeof config.headers?.set === 'function') {
        if (!config.headers.has('X-Usuario-Id')) {
          config.headers.set('X-Usuario-Id', String(session.usuario.id));
        }
      } else if (!config.headers['X-Usuario-Id']) {
        config.headers['X-Usuario-Id'] = String(session.usuario.id);
      }
    }
    if (session?.token) {
      if (typeof config.headers?.set === 'function') {
        if (!config.headers.has('Authorization')) {
          config.headers.set('Authorization', `Bearer ${session.token}`);
        }
      } else if (!config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${session.token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Normaliza los errores devueltos por Axios / Spring Boot (ErrorResponse)
 * en un mensaje descriptivo único para mostrar en la interfaz.
 */
export function extractApiError(error, fallbackMessage = 'Ocurrió un error al comunicarse con el servidor.') {
  if (error?.response) {
    const { data, status } = error.response;

    if (data?.validationErrors && typeof data.validationErrors === 'object') {
      const detalles = Object.entries(data.validationErrors)
        .map(([campo, msg]) => `${campo}: ${msg}`)
        .join(' | ');
      if (detalles) {
        return detalles;
      }
    }

    if (typeof data?.message === 'string' && data.message.trim()) {
      return data.message;
    }

    if (status === 401) {
      return 'Debés iniciar sesión para realizar esta operación.';
    }
    if (status === 403) {
      return 'No tenés permisos para realizar esta acción.';
    }
    if (status === 404) {
      return 'El recurso solicitado no fue encontrado.';
    }
    if (status === 409) {
      return 'Conflicto de estado con el recurso solicitado.';
    }
    if (status >= 500) {
      return 'Error interno del servidor. Intentá nuevamente más tarde.';
    }
  }

  if (error?.code === 'ECONNABORTED') {
    return 'La solicitud superó el tiempo de espera. Verificá tu conexión.';
  }

  if (error?.request) {
    return 'No se pudo conectar con el servidor. Verificá que el backend esté activo.';
  }

  return error?.message || fallbackMessage;
}

export default axiosClient;
