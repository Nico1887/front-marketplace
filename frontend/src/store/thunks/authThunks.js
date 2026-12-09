import { createAsyncThunk } from '@reduxjs/toolkit';
import { authApi } from '../../api/marketplaceApi';
import { extractApiError } from '../../api/axiosClient';

/**
 * Inicia sesión con email y contraseña contra POST /api/auth/login.
 */
export const loginUsuario = createAsyncThunk(
  'auth/loginUsuario',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await authApi.login({ email, password });
      return response.data;
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'No se pudo iniciar sesión.'));
    }
  }
);

/**
 * Registra un nuevo usuario contra POST /api/auth/register.
 */
export const registrarUsuario = createAsyncThunk(
  'auth/registrarUsuario',
  async (datosRegistro, { rejectWithValue }) => {
    try {
      const response = await authApi.register(datosRegistro);
      return response.data;
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'No se pudo completar el registro.'));
    }
  }
);

/**
 * Obtiene los datos actualizados del perfil desde GET /usuarios/{id}.
 */
export const obtenerPerfilUsuario = createAsyncThunk(
  'auth/obtenerPerfilUsuario',
  async (usuarioId, { rejectWithValue }) => {
    try {
      const response = await authApi.obtenerPerfil(usuarioId);
      return response.data;
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'No se pudo cargar el perfil del usuario.'));
    }
  }
);

/**
 * Actualiza los datos del perfil del usuario autenticado en PUT /usuarios/{id}.
 */
export const actualizarPerfilUsuario = createAsyncThunk(
  'auth/actualizarPerfilUsuario',
  async ({ usuarioId, datos }, { rejectWithValue }) => {
    try {
      const response = await authApi.actualizarPerfil(usuarioId, datos);
      return response.data;
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'No se pudo actualizar el perfil.'));
    }
  }
);
