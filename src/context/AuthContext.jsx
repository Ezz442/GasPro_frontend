/* eslint-disable react-refresh/only-export-components */
import { createContext, useEffect, useMemo, useState } from 'react';
import { leer, guardar, borrar } from '../data/storage.js';
import { api, tokens } from '../api/http.js';

export const AuthContext = createContext(null);

const SESION = 'gaspro_sesion';

const TIPOS = {
  ADMINISTRADOR: 'Administrador',
  VENDEDOR: 'Vendedor',
  CLIENTE: 'Cliente',
};

// Convierte el usuario de la API al formato que usa toda la app
const sesionDe = (u) => ({
  id: u.id,
  run: u.run,
  nombre: u.nombre,
  apellidos: u.apellidos,
  correo: u.correo,
  region: u.region,
  comuna: u.comuna,
  direccion: u.direccion,
  tipo: TIPOS[u.rol] ?? 'Cliente',
});

// Si el error no trae status, el servidor no respondio (backend apagado)
const mensajeDe = (error) =>
  error.status ? error.message : 'No se pudo conectar con el servidor';

export function AuthProvider({ children }) {
  // La sesion solo es valida si ademas hay token guardado
  const [usuario, setUsuario] = useState(() =>
    tokens.getAccess() ? leer(SESION, null) : null
  );

  const abrirSesion = (respuesta) => {
    tokens.save(respuesta.accessToken, respuesta.refreshToken);
    const sesion = sesionDe(respuesta.usuario);
    guardar(SESION, sesion);
    setUsuario(sesion);
    return sesion;
  };

  const cerrarSesion = () => {
    tokens.clear();
    borrar(SESION);
    setUsuario(null);
  };

  // Al recargar la pagina: confirma con el servidor que la sesion sigue vigente
  useEffect(() => {
    if (!tokens.getAccess()) return;
    api
      .get('/auth/me')
      .then((u) => {
        const sesion = sesionDe(u);
        guardar(SESION, sesion);
        setUsuario(sesion);
      })
      .catch((error) => {
        if (error.status === 401 || error.status === 403) cerrarSesion();
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (correo, clave) => {
    try {
      const respuesta = await api.post('/auth/login', { correo, clave }, { auth: false });
      return { ok: true, usuario: abrirSesion(respuesta) };
    } catch (error) {
      return { ok: false, error: mensajeDe(error) };
    }
  };

  const registrar = async (datos) => {
    const { run, nombre, apellidos, correo, clave, region, comuna, direccion, fechaNacimiento } = datos;
    try {
      const respuesta = await api.post(
        '/auth/registro',
        // La fecha de nacimiento es opcional: si viene vacia se envia null
        { run, nombre, apellidos, correo, clave, region, comuna, direccion, fechaNacimiento: fechaNacimiento || null },
        { auth: false }
      );
      return { ok: true, usuario: abrirSesion(respuesta) };
    } catch (error) {
      return { ok: false, error: mensajeDe(error) };
    }
  };

  const logout = () => cerrarSesion();

  // Requiere un endpoint PUT /auth/me en el backend (lo agregamos despues)
  const actualizarPerfil = async (cambios) => {
    if (!usuario) return { ok: false, error: 'No hay sesión activa' };
    try {
      const actualizado = await api.put('/auth/me', cambios);
      const sesion = sesionDe(actualizado);
      guardar(SESION, sesion);
      setUsuario(sesion);
      return { ok: true, usuario: sesion };
    } catch (error) {
      return { ok: false, error: mensajeDe(error) };
    }
  };

  const value = useMemo(
    () => ({
      usuario,
      esAdmin: !!usuario && ['Administrador', 'Vendedor'].includes(usuario.tipo),
      login,
      registrar,
      logout,
      actualizarPerfil,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [usuario]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}