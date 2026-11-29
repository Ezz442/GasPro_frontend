import { api } from './http.js';

// La API devuelve la categoria como objeto; la app usa su nombre (texto)
const aProducto = (p) => ({
  ...p,
  categoria: p.categoria?.nombre ?? '',
  categoriaId: p.categoria?.id ?? null,
});

export const listarProductos = async () => (await api.get('/productos')).map(aProducto);

export const listarCategorias = () => api.get('/categorias');