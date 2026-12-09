import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  actualizarProducto,
  actualizarStockProducto,
  agregarImagenProducto,
  clearProductosFeedback,
  crearProducto,
  eliminarImagenProducto,
  eliminarProducto,
  fetchProductosVendedor,
  selectProductosVendedor,
} from '../../../store/slices/productosSlice';
import { selectUsuario } from '../../../store/slices/authSlice';

/**
 * Hook de gestión de productos del vendedor conectado a Redux Toolkit.
 * Reemplaza el estado local/mocks por thunks contra ProductoController y CatalogoController.
 */
export function useProductosVendedor() {
  const dispatch = useDispatch();
  const usuario = useSelector(selectUsuario);
  const { items, categorias, loading, mutating, error, feedback } =
    useSelector(selectProductosVendedor);

  useEffect(() => {
    dispatch(fetchProductosVendedor());
    return () => {
      dispatch(clearProductosFeedback());
    };
  }, [dispatch, usuario?.id]);

  return {
    usuario,
    productos: items,
    categorias,
    cargando: loading,
    procesando: mutating,
    error,
    feedback,
    limpiarFeedback: () => dispatch(clearProductosFeedback()),
    crearProducto: (payload) => dispatch(crearProducto(payload)),
    editarProducto: (id, payload) => dispatch(actualizarProducto({ id, payload })),
    darDeBaja: (id) => dispatch(eliminarProducto(id)),
    actualizarStock: (id, cantidad) => dispatch(actualizarStockProducto({ id, cantidad })),
    agregarImagen: (id, urlImagen) => dispatch(agregarImagenProducto({ id, urlImagen })),
    quitarImagen: (id, imagenId) => dispatch(eliminarImagenProducto({ id, imagenId })),
  };
}
