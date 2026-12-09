import { createAsyncThunk } from '@reduxjs/toolkit';
import { catalogoApi, productosApi } from '../../api/marketplaceApi';
import { extractApiError } from '../../api/axiosClient';

/**
 * Carga los productos y categorías para el panel del vendedor.
 * Consulta el catálogo y obtiene el detalle completo de cada producto para disponer de
 * stock, estado activo, vendedor, categorías e imágenes.
 */
export const fetchProductosVendedor = createAsyncThunk(
  'productos/fetchProductosVendedor',
  async (_, { getState, rejectWithValue }) => {
    try {
      const [catalogoRes, categoriasRes] = await Promise.all([
        catalogoApi.listarProductos({ page: 0, size: 100 }),
        catalogoApi.listarCategorias(),
      ]);

      const resumenes = catalogoRes.data?.content || [];
      const detalles = await Promise.all(
        resumenes.map(async (item) => {
          const detalleRes = await catalogoApi.obtenerProductoPorId(item.id);
          return detalleRes.data;
        })
      );

      const usuario = getState()?.auth?.usuario;
      const posiblesNombres = [
        usuario?.nombre,
        `${usuario?.nombre || ''} ${usuario?.apellido || ''}`.trim(),
        usuario?.username,
      ]
        .filter(Boolean)
        .map((s) => s.toLowerCase());

      // Si hay vendedor autenticado, filtramos sus publicaciones comparando contra nombreVendedor
      const filtrados = posiblesNombres.length > 0
        ? detalles.filter(
            (prod) =>
              !prod.nombreVendedor ||
              posiblesNombres.includes(prod.nombreVendedor.toLowerCase())
          )
        : detalles;

      return {
        items: filtrados.length > 0 ? filtrados : detalles,
        categorias: categoriasRes.data || [],
      };
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'No se pudieron cargar los productos del vendedor.'));
    }
  }
);

/**
 * Crea un nuevo producto del vendedor en POST /productos.
 */
export const crearProducto = createAsyncThunk(
  'productos/crearProducto',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await productosApi.crear(payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'No se pudo crear el producto.'));
    }
  }
);

/**
 * Modifica un producto existente en PUT /productos/{id}.
 */
export const actualizarProducto = createAsyncThunk(
  'productos/actualizarProducto',
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      const response = await productosApi.modificar(id, payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'No se pudo actualizar el producto.'));
    }
  }
);

/**
 * Realiza la baja lógica de un producto en DELETE /productos/{id}.
 */
export const eliminarProducto = createAsyncThunk(
  'productos/eliminarProducto',
  async (id, { rejectWithValue }) => {
    try {
      await productosApi.darDeBaja(id);
      return id;
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'No se pudo dar de baja el producto.'));
    }
  }
);

/**
 * Actualiza el stock de un producto en PATCH /productos/{id}/stock?cantidad=...
 */
export const actualizarStockProducto = createAsyncThunk(
  'productos/actualizarStockProducto',
  async ({ id, cantidad }, { rejectWithValue }) => {
    try {
      const response = await productosApi.actualizarStock(id, cantidad);
      return response.data;
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'No se pudo actualizar el stock.'));
    }
  }
);

/**
 * Agrega una imagen al producto en POST /productos/{id}/imagenes.
 */
export const agregarImagenProducto = createAsyncThunk(
  'productos/agregarImagenProducto',
  async ({ id, urlImagen }, { rejectWithValue }) => {
    try {
      const response = await productosApi.agregarImagen(id, urlImagen);
      return response.data;
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'No se pudo agregar la imagen.'));
    }
  }
);

/**
 * Elimina una imagen de un producto en DELETE /productos/{id}/imagenes/{imagenId}.
 */
export const eliminarImagenProducto = createAsyncThunk(
  'productos/eliminarImagenProducto',
  async ({ id, imagenId }, { rejectWithValue }) => {
    try {
      await productosApi.eliminarImagen(id, imagenId);
      const detalleRes = await catalogoApi.obtenerProductoPorId(id);
      return detalleRes.data;
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'No se pudo eliminar la imagen.'));
    }
  }
);
