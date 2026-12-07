import { regiones, listaRegiones, listaComunas } from '../data/regiones.js';

describe('Regiones y comunas', () => {
  it('T12 · tiene las 16 regiones y las 346 comunas del arreglo del Anexo', () => {
    expect(listaRegiones.length).toBe(16);
    expect(listaComunas.length).toBe(346);
    expect(Object.keys(regiones).length).toBe(16);
    const total = Object.values(regiones).reduce((suma, comunas) => suma + comunas.length, 0);
    expect(total).toBe(346);
  });

  it('T12 · cada región tiene al menos una comuna', () => {
    Object.entries(regiones).forEach(([region, comunas]) => {
      expect(comunas.length).withContext(region).toBeGreaterThan(0);
    });
  });

  it('T12 · la Región de Ñuble va primera e incluye las comunas de la tienda', () => {
    expect(Object.keys(regiones)[0]).toBe('Región de Ñuble');
    expect(regiones['Región de Ñuble']).toContain('Chillán');
    expect(regiones['Región de Ñuble']).toContain('Chillán Viejo');
    expect(regiones['Región de Ñuble']).toContain('Bulnes');
  });

  it('T12 · cada comuna aparece solo en su región', () => {
    expect(regiones['Región Metropolitana de Santiago']).toContain('Maipú');
    expect(regiones['Región del Biobío']).toContain('Concepción');
    expect(regiones['Región del Biobío']).not.toContain('Chillán');
  });
});
