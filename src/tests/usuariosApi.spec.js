import { aUsuario, aRequest } from '../api/usuariosApi.js';

// Respuesta de ejemplo de GET /usuarios (UsuarioResponse)
const respuesta = {
  id: 4,
  run: '123456785',
  nombre: 'Ana',
  apellidos: 'Pérez Mora',
  correo: 'ana@gmail.com',
  rol: 'VENDEDOR',
  region: 'Región de Ñuble',
  comuna: 'Chillán',
  direccion: 'Calle 123',
  fechaNacimiento: '2001-05-20',
};

describe('usuariosApi', () => {
  it('aUsuario convierte el rol en tipo y conserva la fecha de nacimiento', () => {
    const u = aUsuario(respuesta);
    expect(u.tipo).toBe('Vendedor');
    expect(u.fechaNacimiento).toBe('2001-05-20');
  });

  it('aUsuario deja la fecha vacía si el usuario no la informó', () => {
    const u = aUsuario({ ...respuesta, fechaNacimiento: null });
    expect(u.fechaNacimiento).toBe('');
  });

  it('aRequest envía null si la fecha va vacía y omite la clave vacía', () => {
    const r = aRequest({ ...aUsuario(respuesta), clave: '', fechaNacimiento: '' });
    expect(r.fechaNacimiento).toBeNull();
    expect(r.clave).toBeUndefined();
    expect(r.rol).toBe('VENDEDOR');
  });
});
