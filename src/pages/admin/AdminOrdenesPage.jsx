import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Badge from '../../components/atoms/Badge.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import { listarBoletas } from '../../api/ordenesApi.js';
import { formatearPrecio, formatearFecha } from '../../utils/formatters.js';

function AdminOrdenesPage() {
  const [ordenes, setOrdenes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;
    listarBoletas().then((r) => {
      if (!activo) return;
      if (r.ok) setOrdenes(r.ordenes); // la API ya las entrega de la mas reciente a la mas antigua
      else setError(r.error);
      setCargando(false);
    });
    return () => {
      activo = false;
    };
  }, []);

  return (
    <>
      <h1 className="h3 mb-3">Órdenes / Boletas</h1>

      <ErrorMessage message={error} />

      {cargando ? (
        <p className="text-muted">Cargando...</p>
      ) : ordenes.length === 0 && !error ? (
        <div className="alert alert-info">Aún no hay órdenes registradas.</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>N°</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Total</th>
                <th>Estado</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {ordenes.map((o) => (
                <tr key={o.id}>
                  <td>#{o.id}</td>
                  <td>{formatearFecha(o.fecha)}</td>
                  <td>
                    {o.cliente.nombre} {o.cliente.apellidos}
                  </td>
                  <td>{formatearPrecio(o.total)}</td>
                  <td>
                    <Badge text={o.estado} variant={o.estado === 'Pagada' ? 'success' : 'danger'} />
                  </td>
                  <td className="text-end">
                    <Link to={`/admin/ordenes/${o.id}`} className="btn btn-outline-primary btn-sm">
                      Ver boleta
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export default AdminOrdenesPage;