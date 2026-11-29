import { useCatalogo } from './useCatalogo.js';
import { crearCategoria, actualizarCategoria, eliminarCategoria, ejecutar } from '../api/catalogoApi.js';

// Las categorias vienen de la API (a traves del CatalogoContext)
export function useCategorias() {
  const { categorias, cargando, error, recargar } = useCatalogo();

  const crear = (datos) => ejecutar(() => crearCategoria(datos), recargar);
  const actualizar = (id, datos) => ejecutar(() => actualizarCategoria(id, datos), recargar);
  const eliminar = (id) => ejecutar(() => eliminarCategoria(id), recargar);

  return { categorias, cargando, error, recargar, crear, actualizar, eliminar };
}