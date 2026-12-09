import { configureStore } from '@reduxjs/toolkit';
import { AUTH_STORAGE_KEY } from '../api/axiosClient';
import authReducer from './slices/authSlice';
import catalogoReducer from './slices/catalogoSlice';
import productosReducer from './slices/productosSlice';
import carritoReducer from './slices/carritoSlice';
import ordenesReducer from './slices/ordenesSlice';

/**
 * Store central de Redux Toolkit.
 * Agrupa los reducers por dominio funcional del Marketplace:
 * - auth: sesión, login, registro y perfil de usuario.
 * - catalogo: búsqueda, listado paginado, filtros, detalle de producto y categorías.
 * - productos: gestión CRUD de productos del vendedor, stock e imágenes.
 * - carrito: gestión de ítems del carrito de compras del usuario autenticado.
 * - ordenes: checkout, historial y detalle de órdenes de compra.
 */
export const store = configureStore({
  reducer: {
    auth: authReducer,
    catalogo: catalogoReducer,
    productos: productosReducer,
    carrito: carritoReducer,
    ordenes: ordenesReducer,
  },
});

/**
 * Persistencia reactiva de la sesión fuera de los reducers para mantener
 * a todos los reducers 100% puros (sin efectos secundarios internos).
 */
let prevUsuario = store.getState().auth.usuario;
let prevToken = store.getState().auth.token;

store.subscribe(() => {
  const { usuario, token } = store.getState().auth;
  if (usuario === prevUsuario && token === prevToken) return;

  prevUsuario = usuario;
  prevToken = token;

  try {
    if (usuario) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ usuario, token }));
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  } catch {
    // Ignoramos errores de almacenamiento en entornos restringidos
  }
});

export default store;
