import { precioFinal } from '../data/productosDB.js';
import { useCatalogo } from './useCatalogo.js';

// Filtros de búsqueda: texto, categoría y orden
export function filtrarProductos(productos, { texto = '', categoria = '', orden = '' } = {}) {
  const t = texto.trim().toLowerCase();
  let lista = productos.filter((p) => {
    const coincideTexto =
      !t ||
      p.nombre.toLowerCase().includes(t) ||
      p.descripcion.toLowerCase().includes(t) ||
      p.codigo.toLowerCase().includes(t);
    const coincideCategoria = !categoria || p.categoria === categoria;
    return coincideTexto && coincideCategoria;
  });

  if (orden === 'precio-asc') lista = [...lista].sort((a, b) => precioFinal(a) - precioFinal(b));
  if (orden === 'precio-desc') lista = [...lista].sort((a, b) => precioFinal(b) - precioFinal(a));
  if (orden === 'nombre') lista = [...lista].sort((a, b) => a.nombre.localeCompare(b.nombre));
  return lista;
}

const pendiente = async () => ({ ok: false, error: 'Se conecta a la API en el siguiente paso' });

// Los productos vienen de la API (a traves del CatalogoContext)
export function useProductos() {
  const { productos, cargando, error, recargar } = useCatalogo();
  return { productos, cargando, error, recargar, crear: pendiente, actualizar: pendiente, eliminar: pendiente };
}