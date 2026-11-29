import { aOrden } from '../api/ordenesApi.js';

// Respuesta de ejemplo de GET /boletas (BoletaResponse)
const boleta = {
  id: 20260006,
  codigoOrden: 'ORDER20260006',
  fecha: '2026-11-29T08:59:40',
  usuarioId: 3,
  clienteNombre: 'Fernanda',
  clienteApellidos: 'Núñez Soto',
  clienteCorreo: 'fer.nunez@gmail.com',
  entrega: 'Despacho a domicilio',
  calle: 'Camino Real 890',
  departamento: '603',
  region: 'Región de Ñuble',
  comuna: 'Bulnes',
  indicaciones: 'Dejar con el conserje',
  metodoPago: 'tarjeta',
  estado: 'Pagada',
  total: 61000,
  detalles: [
    { codigo: 'CL003', nombre: 'Cilindro GLP 15 kg', precioUnitario: 16000, cantidad: 1, subtotal: 16000 },
    { codigo: 'CL004', nombre: 'Cilindro GLP 45 kg', precioUnitario: 45000, cantidad: 1, subtotal: 45000 },
  ],
};

describe('ordenesApi · aOrden', () => {
  it('agrupa los datos del cliente y de la dirección', () => {
    const orden = aOrden(boleta);
    expect(orden.cliente).toEqual({
      nombre: 'Fernanda',
      apellidos: 'Núñez Soto',
      correo: 'fer.nunez@gmail.com',
    });
    expect(orden.direccion.calle).toBe('Camino Real 890');
    expect(orden.direccion.comuna).toBe('Bulnes');
  });

  it('convierte los detalles en items con precio y cantidad', () => {
    const orden = aOrden(boleta);
    expect(orden.items.length).toBe(2);
    expect(orden.items[1]).toEqual({
      codigo: 'CL004',
      nombre: 'Cilindro GLP 45 kg',
      precio: 45000,
      cantidad: 1,
    });
  });

  it('conserva el código de orden, el estado y el total', () => {
    const orden = aOrden(boleta);
    expect(orden.codigoOrden).toBe('ORDER20260006');
    expect(orden.estado).toBe('Pagada');
    expect(orden.total).toBe(61000);
  });

  it('una boleta sin detalles queda con la lista de items vacía', () => {
    const orden = aOrden({ ...boleta, detalles: undefined });
    expect(orden.items).toEqual([]);
  });
});