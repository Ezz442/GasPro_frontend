import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CheckoutForm from '../../components/organisms/CheckoutForm.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import { useCart } from '../../hooks/useCart.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useCatalogo } from '../../hooks/useCatalogo.js';
import { crearBoleta, guardarUltimaOrden } from '../../api/ordenesApi.js';
import { formatearPrecio } from '../../utils/formatters.js';

function CheckoutPage() {
  const { items, total, vaciar } = useCart();
  const { usuario } = useAuth();
  const { recargar } = useCatalogo();
  const navigate = useNavigate();
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  if (items.length === 0 && !enviando) {
    return (
      <div className="alert alert-info">
        No hay productos para pagar. <Link to="/productos">Ir a productos</Link>
      </div>
    );
  }

  // Si hay sesión iniciada, los datos del cliente se precargan desde la sesión
  const datosIniciales = usuario
    ? {
        nombre: usuario.nombre,
        apellidos: usuario.apellidos,
        correo: usuario.correo,
        calle: usuario.direccion ?? '',
        region: usuario.region ?? '',
        comuna: usuario.comuna ?? '',
      }
    : {};

  const pagar = async (datos) => {
    if (enviando) return;
    setEnviando(true);
    setError('');

    const resultado = await crearBoleta(datos, items);
    if (!resultado.ok) {
      setError(resultado.error);
      setEnviando(false);
      return;
    }

    const orden = resultado.orden;
    guardarUltimaOrden(orden);

    if (orden.estado === 'Pagada') {
      vaciar();
      await recargar(); // el stock ya lo descontó el servidor: se refresca el catálogo
      navigate('/pago-exitoso', { state: { orden } });
    } else {
      navigate('/pago-error', { state: { orden } });
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-lg-9">
        <div className="card shadow-sm">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
              <div>
                <h1 className="h4 mb-0">Carrito de compra</h1>
                <small className="text-muted">Completa la siguiente información</small>
              </div>
              <span className="badge bg-primary fs-6">Total a pagar: {formatearPrecio(total)}</span>
            </div>

            <div className="table-responsive mt-3">
              <table className="table table-sm">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Precio</th>
                    <th>Cantidad</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((i) => (
                    <tr key={i.codigo}>
                      <td>{i.nombre}</td>
                      <td>{formatearPrecio(i.precio)}</td>
                      <td>{i.cantidad}</td>
                      <td>{formatearPrecio(i.precio * i.cantidad)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ErrorMessage message={error} />
            <CheckoutForm total={total} datosIniciales={datosIniciales} onSubmit={pagar} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default CheckoutPage;