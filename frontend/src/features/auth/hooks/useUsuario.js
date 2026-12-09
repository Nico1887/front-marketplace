import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  actualizarPerfilUsuario,
  clearAuthFeedback,
  logout,
  obtenerPerfilUsuario,
  selectAuth,
} from '../../../store/slices/authSlice';

/**
 * Hook de perfil de usuario integrado con Redux Toolkit.
 * Sincroniza el perfil contra GET /usuarios/{id} y permite actualizarlo con PUT /usuarios/{id}.
 */
export function useUsuario() {
  const dispatch = useDispatch();
  const { usuario, isAuthenticated, loading, updating, error, successMessage } =
    useSelector(selectAuth);

  useEffect(() => {
    if (usuario?.id) {
      dispatch(obtenerPerfilUsuario(usuario.id));
    }
    return () => {
      dispatch(clearAuthFeedback());
    };
  }, [dispatch, usuario?.id]);

  const actualizarPerfil = (datos) => {
    if (!usuario?.id) return null;
    return dispatch(actualizarPerfilUsuario({ usuarioId: usuario.id, datos }));
  };

  const cerrarSesion = () => dispatch(logout());

  return {
    usuario,
    isAuthenticated,
    cargando: loading,
    actualizando: updating,
    error,
    exito: successMessage,
    actualizarPerfil,
    cerrarSesion,
  };
}
