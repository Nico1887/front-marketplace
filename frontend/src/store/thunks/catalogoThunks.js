import { createAsyncThunk } from '@reduxjs/toolkit';
import { catalogoApi } from '../../api/marketplaceApi';
import { extractApiError } from '../../api/axiosClient';

/**
 * Obtiene el listado paginado de productos del catálogo desde GET /api/productos.
 * Acepta filtros opcionales: nombre, categoriaId, precioMin, precioMax, page, size.
 */
export const fetchCatalogoProductos = createAsyncThunk(
  'catalogo/fetchCatalogoProductos',
  async (filtros = {}, { rejectWithValue }) => {
    try {
      const params = {};
      if (filtros.nombre && filtros.nombre.trim()) params.nombre = filtros.nombre.trim();
      if (filtros.categoriaId !== undefined && filtros.categoriaId !== null && filtros.categoriaId !== '') {
        params.categoriaId = filtros.categoriaId;
      }
      if (filtros.precioMin !== undefined && filtros.precioMin !== null && filtros.precioMin !== '') {
        params.precioMin = filtros.precioMin;
      }
      if (filtros.precioMax !== undefined && filtros.precioMax !== null && filtros.precioMax !== '') {
        params.precioMax = filtros.precioMax;
      }
      params.page = filtros.page ?? 0;
      params.size = filtros.size ?? 12;

      const response = await catalogoApi.listarProductos(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'No se pudo cargar el catálogo de productos.'));
    }
  }
);

/**
 * Obtiene el detalle completo de un producto desde GET /api/productos/{id}.
 */
export const fetchProductoDetalle = createAsyncThunk(
  'catalogo/fetchProductoDetalle',
  async (productoId, { rejectWithValue }) => {
    try {
      const response = await catalogoApi.obtenerProductoPorId(productoId);
      return response.data;
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'No se pudo cargar el detalle del producto.'));
    }
  }
);

/**
 * Obtiene todas las categorías disponibles desde GET /api/categorias.
 */
export const fetchCategorias = createAsyncThunk(
  'catalogo/fetchCategorias',
  async (_, { rejectWithValue }) => {
    try {
      const response = await catalogoApi.listarCategorias();
      return response.data;
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'No se pudieron cargar las categorías.'));
    }
  }
);
