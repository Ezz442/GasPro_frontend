import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Badge from '../../components/atoms/Badge.jsx';
import { listarUsuarios } from '../../api/usuariosApi.js';
import { listarBoletas } from '../../api/ordenesApi.js';
import { formatearPrecio, formatearFecha } from '../../utils/formatters.js';

function AdminHistorialComprasPage() {
  const { run } = useParams();
  const [usuario, setUsuario] = useState(null);
  const [ordenes, setOrdenes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;
    Promise.all([listarUsuarios(), listarBoletas()]).then(([u, b]) => {
      if (!activo) return;
      if (!u.ok) {
        setError(u.error);
      } else {
        const encontrado = u.usuarios.find((x) => x.run === run) ?? null;
        setUsuario(encontrado);
        if (encontrado && b.ok) {
          // Compras hechas con su sesion o con su mismo correo
          setOrdenes(
            b.ordenes.filter(
              (o) => o.usuarioId === encontrado.id || o.cliente.correo === encontrado.correo
            )
          );
        } else if (!b.ok) {
          setError(b.error);
        }
      }
      setCargando(false);
    });
    return () => {
      activo = false;
    };
  }, [run]);

  if (cargando) return <p className="text-muted">Cargando...</p>;

  if (!usuario) {
    return (
      <div className="alert alert-warning">
        {error || 'Usuario no encontrado.'} <Link to="/admin/usuarios">Volver a usuarios</Link>
      </div>
    );
  }

  return (
    <>
      <Link to="/admin/usuarios" className="btn btn-link px-0 mb-2">
        ← Volver a usuarios
      </Link>
      <h1 className="h3">Historial de compras</h1>
      <p className="text-muted">
        {usuario.nombre} {usuario.apellidos} · {usuario.correo}
      </p>

      {ordenes.length === 0 ? (
        <div className="alert alert-info">Este usuario aún no registra compras.</div>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>N°</th>
                <th>Fecha</th>
                <th>Productos</th>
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
                  <td>{o.items.reduce((s, i) => s + i.cantidad, 0)}</td>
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

export default AdminHistorialComprasPage;