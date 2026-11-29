import { useLocation, useNavigate } from 'react-router-dom';
import OrderSummary from '../../components/organisms/OrderSummary.jsx';
import { leerUltimaOrden } from '../../api/ordenesApi.js';

function PagoErrorPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const orden = location.state?.orden ?? leerUltimaOrden();

  if (!orden) {
    return <div className="alert alert-warning">No hay una orden para mostrar.</div>;
  }

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-lg-9">
        <OrderSummary orden={orden} exito={false} onRetry={() => navigate('/checkout')} />
      </div>
    </div>
  );
}

export default PagoErrorPage;