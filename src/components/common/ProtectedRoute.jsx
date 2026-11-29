import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';

// Protege rutas por sesión y por rol.
// - Sin sesión: va al login.
// - Con sesión pero sin el rol: va a "redirigirA" (por defecto la tienda).
// Puede envolver contenido (children) o ser una ruta "layout" que protege a sus rutas hijas.
function ProtectedRoute({ roles, redirigirA = '/', children }) {
  const { usuario } = useAuth();

  if (!usuario) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(usuario.tipo)) return <Navigate to={redirigirA} replace />;

  return children ?? <Outlet />;
}

export default ProtectedRoute;