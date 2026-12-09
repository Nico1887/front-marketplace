import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  clearAuthFeedback,
  loginUsuario,
  selectAuth,
} from '../../../store/slices/authSlice';

/**
 * Hook de login integrado con Redux Toolkit.
 * Dispara el thunk `loginUsuario` (POST /api/auth/login) y expone estado global.
 */
export function useLogin() {
  const dispatch = useDispatch();
  const { loading, error, isAuthenticated, usuario } = useSelector(selectAuth);

  useEffect(() => {
    return () => {
      dispatch(clearAuthFeedback());
    };
  }, [dispatch]);

  const iniciarSesion = (credenciales) => dispatch(loginUsuario(credenciales));

  return {
    iniciarSesion,
    enviando: loading,
    error,
    isAuthenticated,
    usuario,
  };
}
