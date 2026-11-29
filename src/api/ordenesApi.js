import { api } from './http.js';

// Si el error no trae status, el servidor no respondio (backend apagado)
const mensajeDe = (error) =>
  error.status ? error.message : 'No se pudo conectar con el servidor';

// Convierte la BoletaResponse de la API a la forma que usan las pantallas
// (cliente, direccion e items agrupados), asi OrderSummary no cambia.
export const aOrden = (b) => ({
  id: b.id,
  codigoOrden: b.codigoOrden,
  fecha: b.fecha,
  usuarioId: b.usuarioId,
  cliente: {
    nombre: b.clienteNombre,
    apellidos: b.clienteApellidos,
    correo: b.clienteCorreo,
  },
  direccion: {
    calle: b.calle,
    departamento: b.departamento,
    region: b.region,
    comuna: b.comuna,
    indicaciones: b.indicaciones,
  },
  entrega: b.entrega,
  metodoPago: b.metodoPago,
  estado: b.estado,
  total: b.total,
  items: (b.detalles ?? []).map((d) => ({
    codigo: d.codigoProducto ?? d.productoCodigo ?? d.codigo ?? '',
    nombre: d.nombreProducto ?? d.nombre,
    precio: d.precioUnitario ?? d.precio,
    cantidad: d.cantidad,
  })),
});

const vacioANull = (texto) => (texto && String(texto).trim() ? String(texto).trim() : null);

// POST /boletas (publico: con token queda asociada al usuario, sin token es compra de invitado)
export async function crearBoleta(datos, items) {
  const cuerpo = {
    clienteNombre: datos.nombre,
    clienteApellidos: datos.apellidos,
    clienteCorreo: datos.correo,
    entrega: datos.entrega,
    calle: vacioANull(datos.calle),
    departamento: vacioANull(datos.departamento),
    region: vacioANull(datos.region),
    comuna: vacioANull(datos.comuna),
    indicaciones: vacioANull(datos.indicaciones),
    metodoPago: datos.metodoPago,
    // El precio NO se envia: lo calcula el servidor
    items: items.map((i) => ({ codigo: i.codigo, cantidad: i.cantidad })),
  };
  try {
    const boleta = await api.post('/boletas', cuerpo);
    return { ok: true, orden: aOrden(boleta) };
  } catch (error) {
    return { ok: false, error: mensajeDe(error) };
  }
}

// GET /boletas (solo Administrador y Vendedor)
export async function listarBoletas() {
  try {
    const lista = await api.get('/boletas');
    return { ok: true, ordenes: lista.map(aOrden) };
  } catch (error) {
    return { ok: false, error: mensajeDe(error) };
  }
}

// GET /boletas/{id} (solo Administrador y Vendedor)
export async function obtenerBoleta(id) {
  try {
    const boleta = await api.get(`/boletas/${id}`);
    return { ok: true, orden: aOrden(boleta) };
  } catch (error) {
    return { ok: false, error: mensajeDe(error) };
  }
}

// La boleta recien pagada se recuerda para la pantalla de resultado
const ULTIMA = 'gaspro_ultima_orden';

export function guardarUltimaOrden(orden) {
  try {
    sessionStorage.setItem(ULTIMA, JSON.stringify(orden));
  } catch {
    /* sin sessionStorage: solo se pierde el respaldo al recargar */
  }
}

export function leerUltimaOrden() {
  try {
    return JSON.parse(sessionStorage.getItem(ULTIMA));
  } catch {
    return null;
  }
}