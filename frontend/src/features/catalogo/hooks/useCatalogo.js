import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  clearProductoDetalle,
  fetchCatalogoProductos,
  fetchCategorias,
  fetchProductoDetalle,
  selectCatalogo,
} from '../../../store/slices/catalogoSlice';

/**
 * Hook de catálogo conectado al store global de Redux.
 * Dispara `fetchCatalogoProductos` (GET /api/productos) y `fetchCategorias` (GET /api/categorias).
 */
export function useCatalogo(filtros = null, { autoFetchProductos = true } = {}) {
  const dispatch = useDispatch();
  const {
    productos,
    categorias,
    paginacion,
    loading,
    loadingCategorias,
    error,
  } = useSelector(selectCatalogo);

  const nombre = filtros?.nombre ?? '';
  const categoriaId = filtros?.categoriaId ?? null;
  const precioMin = filtros?.precioMin ?? '';
  const precioMax = filtros?.precioMax ?? '';
  const page = filtros?.page ?? 0;
  const size = filtros?.size ?? 12;

  useEffect(() => {
    if (categorias.length === 0) {
      dispatch(fetchCategorias());
    }
  }, [dispatch, categorias.length]);

  useEffect(() => {
    if (!autoFetchProductos) return;
    dispatch(
      fetchCatalogoProductos({
        nombre,
        categoriaId,
        precioMin,
        precioMax,
        page,
        size,
      })
    );
  }, [dispatch, autoFetchProductos, nombre, categoriaId, precioMin, precioMax, page, size]);

  return {
    productos,
    categorias,
    paginacion,
    cargando: loading,
    cargandoCategorias: loadingCategorias,
    error,
  };
}

/**
 * Hook de detalle de producto conectado a Redux.
 * Dispara `fetchProductoDetalle(id)` contra GET /api/productos/{id}.
 */
export function useProducto(id) {
  const dispatch = useDispatch();
  const {
    productoDetalle,
    productos,
    loadingDetalle,
    errorDetalle,
  } = useSelector(selectCatalogo);

  useEffect(() => {
    if (!id) return undefined;
    dispatch(fetchProductoDetalle(id));
    if (productos.length === 0) {
      dispatch(fetchCatalogoProductos({ page: 0, size: 6 }));
    }
    return () => {
      dispatch(clearProductoDetalle());
    };
  }, [dispatch, id]);

  return {
    producto: productoDetalle,
    productos,
    cargando: loadingDetalle,
    error: errorDetalle,
  };
}
