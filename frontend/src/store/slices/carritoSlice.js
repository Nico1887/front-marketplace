import { createSlice } from '@reduxjs/toolkit';
import {
  fetchCarrito,
  agregarItemCarrito,
  actualizarCantidadCarrito,
  eliminarItemCarrito,
  vaciarCarrito,
} from '../thunks/carritoThunks';
import { ejecutarCheckout } from '../thunks/ordenesThunks';
import { logout } from './authSlice';

const initialState = {
  carritoId: null,
  usuarioId: null,
  items: [],
  total: 0,
  loading: false,
  mutating: false,
  error: null,
};

/**
 * Sincroniza la respuesta CarritoResponse del backend ({ id, detalles, total })
 * con el estado del slice.
 */
function aplicarCarritoResponse(state, payload) {
  const carrito = payload?.carrito;
  state.usuarioId = payload?.usuarioId ?? state.usuarioId;
  state.carritoId = carrito?.id ?? state.carritoId;
  state.items = Array.isArray(carrito?.detalles) ? carrito.detalles : [];
  state.total = Number(carrito?.total ?? 0);
  state.error = null;
}

const carritoSlice = createSlice({
  name: 'carrito',
  initialState,
  reducers: {
    clearCarritoError: (state) => {
      state.error = null;
    },
    resetCarrito: () => ({ ...initialState }),
  },
  extraReducers: (builder) => {
    builder
      // Obtener o crear carrito
      .addCase(fetchCarrito.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCarrito.fulfilled, (state, action) => {
        state.loading = false;
        aplicarCarritoResponse(state, action.payload);
      })
      .addCase(fetchCarrito.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'No se pudo cargar el carrito.';
      })

      // Agregar ítem
      .addCase(agregarItemCarrito.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(agregarItemCarrito.fulfilled, (state, action) => {
        state.mutating = false;
        aplicarCarritoResponse(state, action.payload);
      })
      .addCase(agregarItemCarrito.rejected, (state, action) => {
        state.mutating = false;
        state.error = action.payload || 'No se pudo agregar el producto al carrito.';
      })

      // Actualizar cantidad
      .addCase(actualizarCantidadCarrito.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(actualizarCantidadCarrito.fulfilled, (state, action) => {
        state.mutating = false;
        aplicarCarritoResponse(state, action.payload);
      })
      .addCase(actualizarCantidadCarrito.rejected, (state, action) => {
        state.mutating = false;
        state.error = action.payload || 'No se pudo actualizar la cantidad.';
      })

      // Eliminar ítem
      .addCase(eliminarItemCarrito.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(eliminarItemCarrito.fulfilled, (state, action) => {
        state.mutating = false;
        aplicarCarritoResponse(state, action.payload);
      })
      .addCase(eliminarItemCarrito.rejected, (state, action) => {
        state.mutating = false;
        state.error = action.payload || 'No se pudo eliminar el producto.';
      })

      // Vaciar carrito
      .addCase(vaciarCarrito.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(vaciarCarrito.fulfilled, (state, action) => {
        state.mutating = false;
        aplicarCarritoResponse(state, action.payload);
      })
      .addCase(vaciarCarrito.rejected, (state, action) => {
        state.mutating = false;
        state.error = action.payload || 'No se pudo vaciar el carrito.';
      })

      // Sincronización entre dominios: al confirmarse el checkout, el carrito queda vacío
      .addCase(ejecutarCheckout.fulfilled, (state) => {
        state.items = [];
        state.total = 0;
        state.error = null;
      })

      // Sincronización entre dominios: al cerrar sesión, se limpia el carrito
      .addCase(logout, () => ({ ...initialState }));
  },
});

export const { clearCarritoError, resetCarrito } = carritoSlice.actions;

export {
  fetchCarrito,
  agregarItemCarrito,
  actualizarCantidadCarrito,
  eliminarItemCarrito,
  vaciarCarrito,
};

export const selectCarrito = (state) => state.carrito;
export const selectCarritoItems = (state) => state.carrito.items;
export const selectCarritoTotal = (state) => state.carrito.total;
export const selectCarritoCantidadTotal = (state) =>
  state.carrito.items.reduce((acc, item) => acc + Number(item.cantidad || 0), 0);

export default carritoSlice.reducer;
