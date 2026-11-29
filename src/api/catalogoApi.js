import { api } from './http.js';

// La API devuelve la categoria como objeto; la app usa su nombre (texto)
const aProducto = (p) => ({
  ...p,
  categoria: p.categoria?.nombre ?? '',
  categoriaId: p.categoria?.id ?? null,
});

// ----- Lectura -----
export const listarProductos = async () => (await api.get('/productos')).map(aProducto);
export const listarCriticos = async () => (await api.get('/productos/criticos')).map(aProducto);
export const listarCategorias = () => api.get('/categorias');

// ----- Escritura (productos: la API trabaja con el id numerico) -----
export const crearProducto = (datos) => api.post('/productos', datos);
export const actualizarProducto = (id, datos) => api.put(`/productos/${id}`, datos);
export const eliminarProducto = (id) => api.delete(`/productos/${id}`);

// ----- Escritura (categorias) -----
export const crearCategoria = (datos) => api.post('/categorias', datos);
export const actualizarCategoria = (id, datos) => api.put(`/categorias/${id}`, datos);
export const eliminarCategoria = (id) => api.delete(`/categorias/${id}`);

// Ejecuta una llamada, recarga el catalogo y entrega { ok, error } (formato que usan las pantallas)
export async function ejecutar(accion, recargar) {
  try {
    await accion();
    await recargar();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.status ? e.message : 'No se pudo conectar con el servidor' };
  }
}