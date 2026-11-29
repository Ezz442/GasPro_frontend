import { useContext } from 'react';
import { CatalogoContext } from '../context/CatalogoContext.jsx';

// Valor por defecto: permite usar los componentes (y sus tests) sin el provider
const VACIO = { productos: [], categorias: [], cargando: false, error: '', recargar: async () => {} };

export function useCatalogo() {
  return useContext(CatalogoContext) ?? VACIO;
}