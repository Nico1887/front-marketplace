import { createSlice } from '@reduxjs/toolkit';
import { getStoredSession } from '../../api/axiosClient';
import {
  loginUsuario,
  registrarUsuario,
  obtenerPerfilUsuario,
  actualizarPerfilUsuario,
} from '../thunks/authThunks';

const storedSession = getStoredSession();

/**
 * Estado inicial del dominio auth.
 * Hidrata la sesión persistida si existe un usuario previamente autenticado.
 */
const initialState = {
  usuario: storedSession?.usuario ?? null,
  token: storedSession?.token ?? null,
  isAuthenticated: Boolean(storedSession?.usuario),
  loading: false,
  updating: false,
  error: null,
  successMessage: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    /**
     * Cierra la sesión en el estado global (reducer puro; la sincronización con
     * localStorage la maneja el suscriptor del store).
     */
    logout: (state) => {
      state.usuario = null;
      state.token = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.updating = false;
      state.error = null;
      state.successMessage = null;
    },
    clearAuthError: (state) => {
      state.error = null;
    },
    clearAuthFeedback: (state) => {
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(loginUsuario.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(loginUsuario.fulfilled, (state, action) => {
        state.loading = false;
        state.usuario = action.payload;
        state.token = action.payload?.token ?? null;
        state.isAuthenticated = true;
        state.error = null;
        state.successMessage = 'Sesión iniciada correctamente.';
      })
      .addCase(loginUsuario.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Credenciales inválidas.';
      })

      // Registro
      .addCase(registrarUsuario.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(registrarUsuario.fulfilled, (state, action) => {
        state.loading = false;
        state.usuario = action.payload;
        state.token = action.payload?.token ?? null;
        state.isAuthenticated = true;
        state.error = null;
        state.successMessage = 'Cuenta creada correctamente.';
      })
      .addCase(registrarUsuario.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'No se pudo completar el registro.';
      })

      // Obtener perfil
      .addCase(obtenerPerfilUsuario.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(obtenerPerfilUsuario.fulfilled, (state, action) => {
        state.loading = false;
        state.usuario = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(obtenerPerfilUsuario.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'No se pudo cargar el perfil.';
      })

      // Actualizar perfil
      .addCase(actualizarPerfilUsuario.pending, (state) => {
        state.updating = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(actualizarPerfilUsuario.fulfilled, (state, action) => {
        state.updating = false;
        state.usuario = action.payload;
        state.successMessage = 'Perfil actualizado correctamente.';
      })
      .addCase(actualizarPerfilUsuario.rejected, (state, action) => {
        state.updating = false;
        state.error = action.payload || 'No se pudo actualizar el perfil.';
      });
  },
});

// Acciones síncronas
export const { logout, clearAuthError, clearAuthFeedback } = authSlice.actions;

// Re-exportación de thunks del dominio
export {
  loginUsuario,
  registrarUsuario,
  obtenerPerfilUsuario,
  actualizarPerfilUsuario,
};

// Selectores
export const selectAuth = (state) => state.auth;
export const selectUsuario = (state) => state.auth.usuario;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectAuthLoading = (state) => state.auth.loading;
export const selectAuthError = (state) => state.auth.error;

export default authSlice.reducer;
