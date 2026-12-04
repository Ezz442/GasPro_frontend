import { imagenesProductos } from '../data/data.js';

// Usa la imagen guardada en el producto; si no tiene, la imagen local según su código
export function rutaImagen(producto) {
  const valor = producto.imagen || imagenesProductos[producto.codigo];
  if (!valor) return null;
  return valor.startsWith('http') ? valor : `/img/${valor}`;
}