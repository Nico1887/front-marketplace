import { createAsyncThunk } from '@reduxjs/toolkit';
import { carritoApi } from '../../api/marketplaceApi';
import { extractApiError } from '../../api/axiosClient';

/**
 * Obtiene o crea el carrito activo del usuario en GET /carrito/usuarios/{usuarioId}.
 */
export const fetchCarrito = createAsyncThunk(
  'carrito/fetchCarrito',
  async (usuarioId, { rejectWithValue }) => {
    try {
      const response = await carritoApi.obtenerOCrear(usuarioId);
      return { usuarioId, carrito: response.data };
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'No se pudo cargar el carrito.'));
    }
  }
);

/**
 * Agrega un producto al carrito en POST /carrito/usuarios/{usuarioId}/items.
 */
export const agregarItemCarrito = createAsyncThunk(
  'carrito/agregarItemCarrito',
  async ({ usuarioId, productoId, cantidad = 1 }, { rejectWithValue }) => {
    try {
      const response = await carritoApi.agregarItem(usuarioId, { productoId, cantidad });
      return { usuarioId, carrito: response.data };
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'No se pudo agregar el producto al carrito.'));
    }
  }
);

/**
 * Actualiza la cantidad de un ítem en PUT /carrito/usuarios/{usuarioId}/items/{productoId}.
 */
export const actualizarCantidadCarrito = createAsyncThunk(
  'carrito/actualizarCantidadCarrito',
  async ({ usuarioId, productoId, cantidad }, { rejectWithValue }) => {
    try {
      const response = await carritoApi.actualizarCantidad(usuarioId, productoId, cantidad);
      return { usuarioId, carrito: response.data };
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'No se pudo actualizar la cantidad del ítem.'));
    }
  }
);

/**
 * Elimina un producto del carrito en DELETE /carrito/usuarios/{usuarioId}/items/{productoId}.
 */
export const eliminarItemCarrito = createAsyncThunk(
  'carrito/eliminarItemCarrito',
  async ({ usuarioId, productoId }, { rejectWithValue }) => {
    try {
      const response = await carritoApi.eliminarItem(usuarioId, productoId);
      return { usuarioId, carrito: response.data };
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'No se pudo eliminar el producto del carrito.'));
    }
  }
);

/**
 * Vacía completamente el carrito en DELETE /carrito/usuarios/{usuarioId}/items.
 */
export const vaciarCarrito = createAsyncThunk(
  'carrito/vaciarCarrito',
  async (usuarioId, { rejectWithValue }) => {
    try {
      const response = await carritoApi.vaciar(usuarioId);
      return { usuarioId, carrito: response.data };
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'No se pudo vaciar el carrito.'));
    }
  }
);
