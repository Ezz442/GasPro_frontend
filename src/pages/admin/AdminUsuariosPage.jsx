import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Badge from '../../components/atoms/Badge.jsx';
import Button from '../../components/atoms/Button.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { listarUsuarios, eliminarUsuario } from '../../api/usuariosApi.js';

const colorPorTipo = { Administrador: 'danger', Vendedor: 'warning', Cliente: 'secondary' };

function AdminUsuariosPage() {
  const { usuario: sesion } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    const r = await listarUsuarios();
    if (r.ok) setUsuarios(r.usuarios);
    else setError(r.error);
    setCargando(false);
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const borrar = async (u) => {
    if (u.run === sesion?.run) {
      setError('No puedes eliminar tu propia cuenta mientras tienes la sesión abierta.');
      return;
    }
    if (!window.confirm(`¿Eliminar a ${u.nombre} ${u.apellidos}?`)) return;
    const r = await eliminarUsuario(u.id);
    if (!r.ok) {
      setError(r.error);
      return;
    }
    setError('');
    await cargar();
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">Usuarios</h1>
        <Link to="/admin/usuarios/nuevo" className="btn btn-primary">
          + Nuevo usuario
        </Link>
      </div>

      <ErrorMessage message={error} />

      {cargando ? (
        <p className="text-muted">Cargando...</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>RUN</th>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Tipo</th>
                <th>Comuna</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id}>
                  <td>{u.run}</td>
                  <td>
                    {u.nombre} {u.apellidos}
                  </td>
                  <td>{u.correo}</td>
                  <td>
                    <Badge text={u.tipo} variant={colorPorTipo[u.tipo] || 'secondary'} />
                  </td>
                  <td>{u.comuna}</td>
                  <td className="text-end text-nowrap">
                    <Link to={`/admin/usuarios/${u.run}`} className="btn btn-outline-info btn-sm me-1">
                      Mostrar
                    </Link>
                    <Link to={`/admin/usuarios/${u.run}/historial`} className="btn btn-outline-secondary btn-sm me-1">
                      Historial
                    </Link>
                    <Link to={`/admin/usuarios/${u.run}/editar`} className="btn btn-outline-primary btn-sm me-1">
                      Editar
                    </Link>
                    <Button label="Eliminar" variant="danger" className="btn-sm" onClick={() => borrar(u)} />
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

export default AdminUsuariosPage;