import { createAsyncThunk } from '@reduxjs/toolkit';
import { ordenesApi } from '../../api/marketplaceApi';
import { extractApiError } from '../../api/axiosClient';

/**
 * Ejecuta el checkout del carrito del usuario en POST /api/carrito/usuarios/{usuarioId}/checkout.
 */
export const ejecutarCheckout = createAsyncThunk(
  'ordenes/ejecutarCheckout',
  async (usuarioId, { rejectWithValue }) => {
    try {
      const response = await ordenesApi.checkout(usuarioId);
      return response.data;
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'No se pudo confirmar la compra.'));
    }
  }
);

/**
 * Obtiene el historial de órdenes del usuario en GET /api/ordenes/usuarios/{usuarioId}.
 */
export const fetchOrdenesUsuario = createAsyncThunk(
  'ordenes/fetchOrdenesUsuario',
  async (usuarioId, { rejectWithValue }) => {
    try {
      const response = await ordenesApi.listarPorUsuario(usuarioId);
      return response.data;
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'No se pudo cargar el historial de órdenes.'));
    }
  }
);

/**
 * Obtiene el detalle de una orden específica en GET /api/ordenes/{ordenId}/usuarios/{usuarioId}.
 */
export const fetchOrdenDetalle = createAsyncThunk(
  'ordenes/fetchOrdenDetalle',
  async ({ usuarioId, ordenId }, { rejectWithValue }) => {
    try {
      const response = await ordenesApi.obtenerDetalle(usuarioId, ordenId);
      return response.data;
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'No se pudo cargar el detalle de la orden.'));
    }
  }
);
