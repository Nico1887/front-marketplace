import { createSlice } from '@reduxjs/toolkit';
import {
  fetchCatalogoProductos,
  fetchProductoDetalle,
  fetchCategorias,
} from '../thunks/catalogoThunks';

const INITIAL_FILTROS = {
  nombre: '',
  categoriaId: null,
  precioMin: '',
  precioMax: '',
  orden: 'relevantes',
};

const initialState = {
  productos: [],
  categorias: [],
  productoDetalle: null,
  paginacion: {
    page: 0,
    size: 12,
    totalElements: 0,
    totalPages: 0,
  },
  filtros: { ...INITIAL_FILTROS },
  loading: false,
  loadingCategorias: false,
  loadingDetalle: false,
  error: null,
  errorDetalle: null,
};

const catalogoSlice = createSlice({
  name: 'catalogo',
  initialState,
  reducers: {
    setFiltrosCatalogo: (state, action) => {
      state.filtros = { ...state.filtros, ...action.payload };
      state.paginacion.page = 0;
    },
    setPaginaCatalogo: (state, action) => {
      state.paginacion.page = action.payload;
    },
    resetFiltrosCatalogo: (state) => {
      state.filtros = { ...INITIAL_FILTROS };
      state.paginacion.page = 0;
    },
    clearProductoDetalle: (state) => {
      state.productoDetalle = null;
      state.errorDetalle = null;
    },
    clearCatalogoError: (state) => {
      state.error = null;
      state.errorDetalle = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Listado paginado de productos del catálogo
      .addCase(fetchCatalogoProductos.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCatalogoProductos.fulfilled, (state, action) => {
        state.loading = false;
        const data = action.payload;
        if (Array.isArray(data)) {
          state.productos = data;
          state.paginacion = {
            page: 0,
            size: data.length,
            totalElements: data.length,
            totalPages: 1,
          };
        } else {
          state.productos = data?.content || [];
          state.paginacion = {
            page: data?.number ?? 0,
            size: data?.size ?? state.paginacion.size,
            totalElements: data?.totalElements ?? state.productos.length,
            totalPages: data?.totalPages ?? 1,
          };
        }
      })
      .addCase(fetchCatalogoProductos.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'No se pudo cargar el catálogo.';
      })

      // Detalle de un producto
      .addCase(fetchProductoDetalle.pending, (state) => {
        state.loadingDetalle = true;
        state.errorDetalle = null;
      })
      .addCase(fetchProductoDetalle.fulfilled, (state, action) => {
        state.loadingDetalle = false;
        state.productoDetalle = action.payload;
      })
      .addCase(fetchProductoDetalle.rejected, (state, action) => {
        state.loadingDetalle = false;
        state.productoDetalle = null;
        state.errorDetalle = action.payload || 'No se pudo cargar el detalle del producto.';
      })

      // Categorías
      .addCase(fetchCategorias.pending, (state) => {
        state.loadingCategorias = true;
      })
      .addCase(fetchCategorias.fulfilled, (state, action) => {
        state.loadingCategorias = false;
        state.categorias = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchCategorias.rejected, (state, action) => {
        state.loadingCategorias = false;
        state.error = action.payload || 'No se pudieron cargar las categorías.';
      });
  },
});

export const {
  setFiltrosCatalogo,
  setPaginaCatalogo,
  resetFiltrosCatalogo,
  clearProductoDetalle,
  clearCatalogoError,
} = catalogoSlice.actions;

export {
  fetchCatalogoProductos,
  fetchProductoDetalle,
  fetchCategorias,
};

export const selectCatalogo = (state) => state.catalogo;
export const selectCatalogoProductos = (state) => state.catalogo.productos;
export const selectCatalogoCategorias = (state) => state.catalogo.categorias;
export const selectProductoDetalle = (state) => state.catalogo.productoDetalle;

export default catalogoSlice.reducer;
