import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectUsuario } from '../../../store/slices/authSlice';
import {
  clearOrdenDetalle,
  fetchOrdenDetalle,
  fetchOrdenesUsuario,
  selectOrdenes,
} from '../../../store/slices/ordenesSlice';

/**
 * Historial de órdenes del usuario conectado a Redux Toolkit.
 * Dispara GET /api/ordenes/usuarios/{usuarioId}.
 */
export function useOrdenes() {
  const dispatch = useDispatch();
  const usuario = useSelector(selectUsuario);
  const { historial, loading, error } = useSelector(selectOrdenes);

  useEffect(() => {
    if (usuario?.id) {
      dispatch(fetchOrdenesUsuario(usuario.id));
    }
  }, [dispatch, usuario?.id]);

  return {
    usuario,
    ordenes: historial,
    cargando: loading,
    error,
  };
}

/**
 * Detalle de una orden puntual conectado a Redux Toolkit.
 * Dispara GET /api/ordenes/{ordenId}/usuarios/{usuarioId}.
 */
export function useOrden(id) {
  const dispatch = useDispatch();
  const usuario = useSelector(selectUsuario);
  const { ordenDetalle, loadingDetalle, error } = useSelector(selectOrdenes);

  useEffect(() => {
    if (usuario?.id && id) {
      dispatch(fetchOrdenDetalle({ usuarioId: usuario.id, ordenId: id }));
    }
    return () => {
      dispatch(clearOrdenDetalle());
    };
  }, [dispatch, usuario?.id, id]);

  return {
    usuario,
    orden: ordenDetalle,
    cargando: loadingDetalle,
    error,
  };
}
