import { precioFinal } from '../data/productosDB.js';
import { useCatalogo } from './useCatalogo.js';
import { crearProducto, actualizarProducto, eliminarProducto, ejecutar } from '../api/catalogoApi.js';

// Filtros de búsqueda: texto, categoría y orden
export function filtrarProductos(productos, { texto = '', categoria = '', orden = '' } = {}) {
  const t = texto.trim().toLowerCase();
  let lista = productos.filter((p) => {
    const coincideTexto =
      !t ||
      p.nombre.toLowerCase().includes(t) ||
      (p.descripcion ?? '').toLowerCase().includes(t) ||
      p.codigo.toLowerCase().includes(t);
    const coincideCategoria = !categoria || p.categoria === categoria;
    return coincideTexto && coincideCategoria;
  });

  if (orden === 'precio-asc') lista = [...lista].sort((a, b) => precioFinal(a) - precioFinal(b));
  if (orden === 'precio-desc') lista = [...lista].sort((a, b) => precioFinal(b) - precioFinal(a));
  if (orden === 'nombre') lista = [...lista].sort((a, b) => a.nombre.localeCompare(b.nombre));
  return lista;
}

const noEncontrado = { ok: false, error: 'Producto no encontrado' };

// Los productos vienen de la API (a traves del CatalogoContext).
// La API edita y borra por id numerico, asi que se busca el producto por codigo.
export function useProductos() {
  const { productos, cargando, error, recargar } = useCatalogo();

  const crear = (datos) => ejecutar(() => crearProducto(datos), recargar);

  const actualizar = async (codigo, datos) => {
    const p = productos.find((x) => x.codigo === codigo);
    if (!p) return noEncontrado;
    return ejecutar(() => actualizarProducto(p.id, datos), recargar);
  };

  const eliminar = async (codigo) => {
    const p = productos.find((x) => x.codigo === codigo);
    if (!p) return noEncontrado;
    return ejecutar(() => eliminarProducto(p.id), recargar);
  };

  return { productos, cargando, error, recargar, crear, actualizar, eliminar };
}