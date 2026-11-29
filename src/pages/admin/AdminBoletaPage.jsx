import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import OrderSummary from '../../components/organisms/OrderSummary.jsx';
import { obtenerBoleta } from '../../api/ordenesApi.js';

function AdminBoletaPage() {
  const { id } = useParams();
  const [orden, setOrden] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;
    obtenerBoleta(id).then((r) => {
      if (!activo) return;
      if (r.ok) setOrden(r.orden);
      else setError(r.error);
      setCargando(false);
    });
    return () => {
      activo = false;
    };
  }, [id]);

  if (cargando) return <p className="text-muted">Cargando...</p>;

  if (!orden) {
    return (
      <div className="alert alert-warning">
        {error || 'Orden no encontrada.'} <Link to="/admin/ordenes">Volver a órdenes</Link>
      </div>
    );
  }

  return (
    <>
      <Link to="/admin/ordenes" className="btn btn-link px-0 mb-3">
        ← Volver a órdenes
      </Link>
      <OrderSummary orden={orden} exito={orden.estado === 'Pagada'} onPrint={() => window.print()} />
    </>
  );
}

export default AdminBoletaPage;