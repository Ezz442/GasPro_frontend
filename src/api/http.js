const API_URL = import.meta.env?.VITE_API_URL || 'http://localhost:8080/api/v1';

const ACCESS_KEY = 'gaspro_access_token';
const REFRESH_KEY = 'gaspro_refresh_token';

// La sesion persiste porque los tokens viven en localStorage
export const tokens = {
  getAccess: () => localStorage.getItem(ACCESS_KEY),
  getRefresh: () => localStorage.getItem(REFRESH_KEY),
  save: (access, refresh) => {
    localStorage.setItem(ACCESS_KEY, access);
    localStorage.setItem(REFRESH_KEY, refresh);
  },
  clear: () => {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

let renovando = null;

// Pide un access token nuevo con el refresh token (una sola vez a la vez)
async function renovarToken() {
  const refreshToken = tokens.getRefresh();
  if (!refreshToken) return false;
  if (!renovando) {
    renovando = fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })
      .then(async (res) => {
        if (!res.ok) return false;
        const data = await res.json();
        tokens.save(data.accessToken, data.refreshToken);
        return true;
      })
      .catch(() => false)
      .finally(() => {
        renovando = null;
      });
  }
  return renovando;
}

export async function request(path, { method = 'GET', body, auth = true } = {}, reintento = true) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = tokens.getAccess();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  // Access token vencido: renovar y repetir la llamada una vez
  if (res.status === 401 && auth && reintento && tokens.getRefresh()) {
    if (await renovarToken()) {
      return request(path, { method, body, auth }, false);
    }
    tokens.clear();
  }

  if (!res.ok) {
    let mensaje = `Error ${res.status}`;
    try {
      const data = await res.json();
      mensaje = data.mensaje || mensaje;
    } catch {
      // la respuesta no traia JSON
    }
    const error = new Error(mensaje);
    error.status = res.status;
    throw error;
  }

  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  get: (path) => request(path),
  post: (path, body, opciones) => request(path, { method: 'POST', body, ...opciones }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  delete: (path) => request(path, { method: 'DELETE' }),
};