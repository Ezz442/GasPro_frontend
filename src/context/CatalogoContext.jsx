/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { listarProductos, listarCategorias } from '../api/catalogoApi.js';

export const CatalogoContext = createContext(null);

// Carga productos y categorias desde la API una vez y los comparte con toda la app
export function CatalogoProvider({ children }) {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const recargar = useCallback(async () => {
    try {
      const [prods, cats] = await Promise.all([listarProductos(), listarCategorias()]);
      setProductos(prods);
      setCategorias(cats);
      setError('');
    } catch (e) {
      setError(e.status ? e.message : 'No se pudo conectar con el servidor');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    recargar();
  }, [recargar]);

  const value = useMemo(
    () => ({ productos, categorias, cargando, error, recargar }),
    [productos, categorias, cargando, error, recargar]
  );

  return <CatalogoContext.Provider value={value}>{children}</CatalogoContext.Provider>;
}