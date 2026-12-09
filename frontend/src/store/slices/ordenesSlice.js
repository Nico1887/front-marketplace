import { createSlice } from '@reduxjs/toolkit';
import {
  ejecutarCheckout,
  fetchOrdenesUsuario,
  fetchOrdenDetalle,
} from '../thunks/ordenesThunks';
import { logout } from './authSlice';

const initialState = {
  historial: [],
  ordenDetalle: null,
  ultimaOrdenConfirmada: null,
  loading: false,
  loadingDetalle: false,
  loadingCheckout: false,
  error: null,
};

const ordenesSlice = createSlice({
  name: 'ordenes',
  initialState,
  reducers: {
    clearOrdenesError: (state) => {
      state.error = null;
    },
    clearOrdenDetalle: (state) => {
      state.ordenDetalle = null;
    },
    clearUltimaOrdenConfirmada: (state) => {
      state.ultimaOrdenConfirmada = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Checkout
      .addCase(ejecutarCheckout.pending, (state) => {
        state.loadingCheckout = true;
        state.error = null;
      })
      .addCase(ejecutarCheckout.fulfilled, (state, action) => {
        state.loadingCheckout = false;
        state.ultimaOrdenConfirmada = action.payload;
        if (action.payload) {
          state.historial = [
            action.payload,
            ...state.historial.filter((o) => Number(o.id) !== Number(action.payload.id)),
          ];
        }
      })
      .addCase(ejecutarCheckout.rejected, (state, action) => {
        state.loadingCheckout = false;
        state.error = action.payload || 'No se pudo procesar la compra.';
      })

      // Historial de órdenes del usuario
      .addCase(fetchOrdenesUsuario.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrdenesUsuario.fulfilled, (state, action) => {
        state.loading = false;
        state.historial = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchOrdenesUsuario.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'No se pudo cargar el historial de órdenes.';
      })

      // Detalle de una orden específica
      .addCase(fetchOrdenDetalle.pending, (state) => {
        state.loadingDetalle = true;
        state.error = null;
      })
      .addCase(fetchOrdenDetalle.fulfilled, (state, action) => {
        state.loadingDetalle = false;
        state.ordenDetalle = action.payload;
      })
      .addCase(fetchOrdenDetalle.rejected, (state, action) => {
        state.loadingDetalle = false;
        state.ordenDetalle = null;
        state.error = action.payload || 'No se pudo cargar el detalle de la orden.';
      })

      // Sincronización entre dominios: al cerrar sesión, se limpian las órdenes del usuario
      .addCase(logout, () => ({ ...initialState }));
  },
});

export const {
  clearOrdenesError,
  clearOrdenDetalle,
  clearUltimaOrdenConfirmada,
} = ordenesSlice.actions;

export {
  ejecutarCheckout,
  fetchOrdenesUsuario,
  fetchOrdenDetalle,
};

export const selectOrdenes = (state) => state.ordenes;
export const selectOrdenesHistorial = (state) => state.ordenes.historial;
export const selectOrdenDetalle = (state) => state.ordenes.ordenDetalle;
export const selectUltimaOrdenConfirmada = (state) => state.ordenes.ultimaOrdenConfirmada;

export default ordenesSlice.reducer;
