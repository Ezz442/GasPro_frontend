import { api } from './http.js';

// Si el error no trae status, el servidor no respondio (backend apagado)
const mensajeDe = (error) =>
  error.status ? error.message : 'No se pudo conectar con el servidor';

// rol de la API <-> tipo que usa la interfaz
const TIPOS = { ADMINISTRADOR: 'Administrador', VENDEDOR: 'Vendedor', CLIENTE: 'Cliente' };
const ROLES = { Administrador: 'ADMINISTRADOR', Vendedor: 'VENDEDOR', Cliente: 'CLIENTE' };

export const aUsuario = (u) => ({
  id: u.id,
  run: u.run,
  nombre: u.nombre,
  apellidos: u.apellidos,
  correo: u.correo,
  region: u.region,
  comuna: u.comuna,
  direccion: u.direccion,
  fechaNacimiento: u.fechaNacimiento ?? '',
  tipo: TIPOS[u.rol] ?? 'Cliente',
});

// Formato que espera la API (UsuarioRequest).
// Si la clave viene vacia no se envia: al editar significa "no cambiarla".
export const aRequest = (d) => ({
  run: d.run,
  nombre: d.nombre,
  apellidos: d.apellidos,
  correo: d.correo,
  clave: d.clave ? d.clave : undefined,
  rol: ROLES[d.tipo] ?? 'CLIENTE',
  region: d.region,
  comuna: d.comuna,
  direccion: d.direccion,
  // Opcional: si viene vacia se envia null
  fechaNacimiento: d.fechaNacimiento || null,
});

// GET /usuarios (solo Administrador)
export async function listarUsuarios() {
  try {
    const lista = await api.get('/usuarios');
    return { ok: true, usuarios: lista.map(aUsuario) };
  } catch (error) {
    return { ok: false, error: mensajeDe(error) };
  }
}

// POST /usuarios
export async function crearUsuario(datos) {
  try {
    await api.post('/usuarios', aRequest(datos));
    return { ok: true };
  } catch (error) {
    return { ok: false, error: mensajeDe(error) };
  }
}

// PUT /usuarios/{id}
export async function actualizarUsuario(id, datos) {
  try {
    await api.put(`/usuarios/${id}`, aRequest(datos));
    return { ok: true };
  } catch (error) {
    return { ok: false, error: mensajeDe(error) };
  }
}

// DELETE /usuarios/{id}
export async function eliminarUsuario(id) {
  try {
    await api.delete(`/usuarios/${id}`);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: mensajeDe(error) };
  }
}