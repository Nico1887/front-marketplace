import { createSlice } from '@reduxjs/toolkit';
import {
  fetchProductosVendedor,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
  actualizarStockProducto,
  agregarImagenProducto,
  eliminarImagenProducto,
} from '../thunks/productosThunks';

const initialState = {
  items: [],
  categorias: [],
  loading: false,
  mutating: false,
  error: null,
  feedback: null,
};

/**
 * Helper puro para reemplazar un producto actualizado dentro del listado del estado.
 */
function reemplazarProductoEnLista(items, productoActualizado) {
  if (!productoActualizado?.id) return items;
  const idx = items.findIndex((p) => Number(p.id) === Number(productoActualizado.id));
  if (idx === -1) {
    return [productoActualizado, ...items];
  }
  items[idx] = productoActualizado;
  return items;
}

const productosSlice = createSlice({
  name: 'productos',
  initialState,
  reducers: {
    clearProductosError: (state) => {
      state.error = null;
    },
    clearProductosFeedback: (state) => {
      state.feedback = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Listado inicial del vendedor
      .addCase(fetchProductosVendedor.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductosVendedor.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload?.items || [];
        state.categorias = action.payload?.categorias || [];
      })
      .addCase(fetchProductosVendedor.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'No se pudieron cargar los productos.';
      })

      // Crear producto (POST /productos)
      .addCase(crearProducto.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(crearProducto.fulfilled, (state, action) => {
        state.mutating = false;
        state.items.unshift(action.payload);
        state.feedback = { tipo: 'ok', texto: 'Producto creado correctamente.' };
      })
      .addCase(crearProducto.rejected, (state, action) => {
        state.mutating = false;
        const msg = action.payload || 'No se pudo crear el producto.';
        state.error = msg;
        state.feedback = { tipo: 'error', texto: msg };
      })

      // Modificar producto (PUT /productos/{id})
      .addCase(actualizarProducto.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(actualizarProducto.fulfilled, (state, action) => {
        state.mutating = false;
        reemplazarProductoEnLista(state.items, action.payload);
        state.feedback = { tipo: 'ok', texto: 'Cambios guardados correctamente.' };
      })
      .addCase(actualizarProducto.rejected, (state, action) => {
        state.mutating = false;
        const msg = action.payload || 'No se pudo actualizar el producto.';
        state.error = msg;
        state.feedback = { tipo: 'error', texto: msg };
      })

      // Baja lógica (DELETE /productos/{id})
      .addCase(eliminarProducto.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(eliminarProducto.fulfilled, (state, action) => {
        state.mutating = false;
        const idEliminado = Number(action.payload);
        const prod = state.items.find((p) => Number(p.id) === idEliminado);
        if (prod) {
          prod.activo = false;
        }
        state.feedback = { tipo: 'ok', texto: 'Producto dado de baja correctamente.' };
      })
      .addCase(eliminarProducto.rejected, (state, action) => {
        state.mutating = false;
        const msg = action.payload || 'No se pudo dar de baja el producto.';
        state.error = msg;
        state.feedback = { tipo: 'error', texto: msg };
      })

      // Actualizar stock (PATCH /productos/{id}/stock)
      .addCase(actualizarStockProducto.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(actualizarStockProducto.fulfilled, (state, action) => {
        state.mutating = false;
        reemplazarProductoEnLista(state.items, action.payload);
        state.feedback = { tipo: 'ok', texto: 'Stock actualizado correctamente.' };
      })
      .addCase(actualizarStockProducto.rejected, (state, action) => {
        state.mutating = false;
        const msg = action.payload || 'No se pudo actualizar el stock.';
        state.error = msg;
        state.feedback = { tipo: 'error', texto: msg };
      })

      // Agregar imagen (POST /productos/{id}/imagenes)
      .addCase(agregarImagenProducto.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(agregarImagenProducto.fulfilled, (state, action) => {
        state.mutating = false;
        reemplazarProductoEnLista(state.items, action.payload);
        state.feedback = { tipo: 'ok', texto: 'Imagen agregada correctamente.' };
      })
      .addCase(agregarImagenProducto.rejected, (state, action) => {
        state.mutating = false;
        const msg = action.payload || 'No se pudo agregar la imagen.';
        state.error = msg;
        state.feedback = { tipo: 'error', texto: msg };
      })

      // Eliminar imagen (DELETE /productos/{id}/imagenes/{imagenId})
      .addCase(eliminarImagenProducto.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(eliminarImagenProducto.fulfilled, (state, action) => {
        state.mutating = false;
        reemplazarProductoEnLista(state.items, action.payload);
        state.feedback = { tipo: 'ok', texto: 'Imagen eliminada correctamente.' };
      })
      .addCase(eliminarImagenProducto.rejected, (state, action) => {
        state.mutating = false;
        const msg = action.payload || 'No se pudo eliminar la imagen.';
        state.error = msg;
        state.feedback = { tipo: 'error', texto: msg };
      });
  },
});

export const { clearProductosError, clearProductosFeedback } = productosSlice.actions;

export {
  fetchProductosVendedor,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
  actualizarStockProducto,
  agregarImagenProducto,
  eliminarImagenProducto,
};

export const selectProductosVendedor = (state) => state.productos;

export default productosSlice.reducer;
