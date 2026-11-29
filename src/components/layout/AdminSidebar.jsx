import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';

// "roles": quién ve cada sección (según el Anexo 1)
const secciones = [
  { to: '/admin', texto: 'Dashboard', icono: '📊', end: true, roles: ['Administrador'] },
  { to: '/admin/ordenes', texto: 'Órdenes', icono: '🧾', roles: ['Administrador', 'Vendedor'] },
  { to: '/admin/productos', texto: 'Productos', icono: '📦', roles: ['Administrador', 'Vendedor'] },
  { to: '/admin/categorias', texto: 'Categorías', icono: '🏷️', roles: ['Administrador'] },
  { to: '/admin/usuarios', texto: 'Usuarios', icono: '👥', roles: ['Administrador'] },
  { to: '/admin/reportes', texto: 'Reportes', icono: '📈', roles: ['Administrador'] },
];

const claseLink = ({ isActive }) =>
  `list-group-item list-group-item-action ${isActive ? 'active' : ''}`;

function AdminSidebar() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const esAdministrador = usuario?.tipo === 'Administrador';

  const cerrarSesion = () => {
    logout();
    navigate('/');
  };

  return (
    <div>
      <h5 className="fw-bold mb-1">GasPro Admin</h5>
      <p className="small text-muted mb-3">
        {usuario?.nombre} · {usuario?.tipo}
      </p>

      <div className="list-group mb-3">
        {secciones
          .filter((s) => s.roles.includes(usuario?.tipo))
          .map((s) => (
            <NavLink key={s.to} to={s.to} end={s.end} className={claseLink}>
              {s.icono} {s.texto}
            </NavLink>
          ))}
      </div>

      {esAdministrador && (
        <div className="list-group mb-3">
          <NavLink to="/admin/perfil" className={claseLink}>
            👤 Perfil
          </NavLink>
        </div>
      )}

      <div className="d-grid gap-2">
        {esAdministrador && (
          <Link to="/" className="btn btn-dark btn-sm">
            🏪 Tienda
          </Link>
        )}
        <button type="button" className="btn btn-danger btn-sm" onClick={cerrarSesion}>
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}

export default AdminSidebar;