import axiosClient from './axiosClient';

/**
 * Capa centralizada de llamadas HTTP agrupadas por dominio.
 * Cada ruta respeta el @RequestMapping exacto de los controllers del backend
 * (considerando server.servlet.context-path=/api configurado en baseURL).
 */

export const authApi = {
  login: (credentials) => axiosClient.post('/api/auth/login', credentials),
  register: (payload) => axiosClient.post('/api/auth/register', payload),
  obtenerPerfil: (usuarioId) => axiosClient.get(`/usuarios/${usuarioId}`),
  actualizarPerfil: (usuarioId, payload) => axiosClient.put(`/usuarios/${usuarioId}`, payload),
};

export const catalogoApi = {
  listarProductos: (params = {}) => axiosClient.get('/api/productos', { params }),
  obtenerProductoPorId: (productoId) => axiosClient.get(`/api/productos/${productoId}`),
  listarCategorias: () => axiosClient.get('/api/categorias'),
};

export const productosApi = {
  crear: (payload) => axiosClient.post('/productos', payload),
  modificar: (productoId, payload) => axiosClient.put(`/productos/${productoId}`, payload),
  darDeBaja: (productoId) => axiosClient.delete(`/productos/${productoId}`),
  actualizarStock: (productoId, cantidad) =>
    axiosClient.patch(`/productos/${productoId}/stock`, null, { params: { cantidad } }),
  agregarImagen: (productoId, urlImagen) =>
    axiosClient.post(`/productos/${productoId}/imagenes`, { urlImagen }),
  eliminarImagen: (productoId, imagenId) =>
    axiosClient.delete(`/productos/${productoId}/imagenes/${imagenId}`),
};

export const carritoApi = {
  obtenerOCrear: (usuarioId) => axiosClient.get(`/carrito/usuarios/${usuarioId}`),
  agregarItem: (usuarioId, payload) => axiosClient.post(`/carrito/usuarios/${usuarioId}/items`, payload),
  actualizarCantidad: (usuarioId, productoId, cantidad) =>
    axiosClient.put(`/carrito/usuarios/${usuarioId}/items/${productoId}`, { cantidad }),
  eliminarItem: (usuarioId, productoId) =>
    axiosClient.delete(`/carrito/usuarios/${usuarioId}/items/${productoId}`),
  vaciar: (usuarioId) => axiosClient.delete(`/carrito/usuarios/${usuarioId}/items`),
};

export const ordenesApi = {
  checkout: (usuarioId) => axiosClient.post(`/api/carrito/usuarios/${usuarioId}/checkout`),
  listarPorUsuario: (usuarioId) => axiosClient.get(`/api/ordenes/usuarios/${usuarioId}`),
  obtenerDetalle: (usuarioId, ordenId) => axiosClient.get(`/api/ordenes/${ordenId}/usuarios/${usuarioId}`),
};
