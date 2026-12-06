import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Badge from '../../components/atoms/Badge.jsx';
import { listarUsuarios } from '../../api/usuariosApi.js';

const colorPorTipo = { Administrador: 'danger', Vendedor: 'warning', Cliente: 'secondary' };

// "2001-05-20" -> "20-05-2001" (sin pasar por Date, para no correr el día por la zona horaria)
const mostrarFecha = (fecha) => (fecha ? fecha.split('-').reverse().join('-') : 'No informada');

// Vista "Mostrar usuario": todos los datos de un usuario, buscado por RUN
function AdminUsuarioDetallePage() {
  const { run } = useParams();
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;
    listarUsuarios().then((r) => {
      if (!activo) return;
      if (r.ok) setUsuario(r.usuarios.find((u) => u.run === run) ?? null);
      else setError(r.error);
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
      <h1 className="h3">
        {usuario.nombre} {usuario.apellidos}{' '}
        <Badge text={usuario.tipo} variant={colorPorTipo[usuario.tipo] || 'secondary'} />
      </h1>

      <div className="card shadow-sm" style={{ maxWidth: '700px' }}>
        <div className="card-body">
          <dl className="row mb-0">
            <dt className="col-sm-4">RUN</dt>
            <dd className="col-sm-8">{usuario.run}</dd>
            <dt className="col-sm-4">Nombre</dt>
            <dd className="col-sm-8">{usuario.nombre}</dd>
            <dt className="col-sm-4">Apellidos</dt>
            <dd className="col-sm-8">{usuario.apellidos}</dd>
            <dt className="col-sm-4">Correo</dt>
            <dd className="col-sm-8">{usuario.correo}</dd>
            <dt className="col-sm-4">Fecha de nacimiento</dt>
            <dd className="col-sm-8">{mostrarFecha(usuario.fechaNacimiento)}</dd>
            <dt className="col-sm-4">Tipo de usuario</dt>
            <dd className="col-sm-8">{usuario.tipo}</dd>
            <dt className="col-sm-4">Región</dt>
            <dd className="col-sm-8">{usuario.region}</dd>
            <dt className="col-sm-4">Comuna</dt>
            <dd className="col-sm-8">{usuario.comuna}</dd>
            <dt className="col-sm-4">Dirección</dt>
            <dd className="col-sm-8">{usuario.direccion}</dd>
          </dl>
        </div>
      </div>

      <div className="d-flex gap-2 mt-3">
        <Link to={`/admin/usuarios/${usuario.run}/editar`} className="btn btn-primary">
          Editar
        </Link>
        <Link to={`/admin/usuarios/${usuario.run}/historial`} className="btn btn-outline-secondary">
          Historial de compras
        </Link>
      </div>
    </>
  );
}

export default AdminUsuarioDetallePage;
