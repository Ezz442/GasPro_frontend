import { Link, useParams } from 'react-router-dom';
import Badge from '../../components/atoms/Badge.jsx';
import { useProductos } from '../../hooks/useProductos.js';
import { formatearPrecio } from '../../utils/formatters.js';

function AdminProductoDetallePage() {
  const { codigo } = useParams();
  const { productos, cargando } = useProductos();

  if (cargando) return <p className="text-muted">Cargando...</p>;

  const p = productos.find((x) => x.codigo === codigo);
  if (!p) {
    return (
      <div className="alert alert-warning">
        Producto no encontrado. <Link to="/admin/productos">Volver a productos</Link>
      </div>
    );
  }

  const critico = p.stock <= p.stockCritico;

  return (
    <>
      <Link to="/admin/productos" className="btn btn-link px-0 mb-2">
        ← Volver a productos
      </Link>
      <h1 className="h3">
        {p.nombre} <small className="text-muted">({p.codigo})</small>
      </h1>

      <div className="card shadow-sm" style={{ maxWidth: '700px' }}>
        <div className="card-body">
          <p className="text-muted">{p.descripcion}</p>
          <dl className="row mb-0">
            <dt className="col-sm-4">Categoría</dt>
            <dd className="col-sm-8">{p.categoria}</dd>
            <dt className="col-sm-4">Unidad</dt>
            <dd className="col-sm-8">{p.unidad}</dd>
            <dt className="col-sm-4">Precio residencial</dt>
            <dd className="col-sm-8">{formatearPrecio(p.precioResidencial)}</dd>
            <dt className="col-sm-4">Precio comercial</dt>
            <dd className="col-sm-8">{formatearPrecio(p.precioComercial)}</dd>
            <dt className="col-sm-4">Descuento</dt>
            <dd className="col-sm-8">{p.descuento}%</dd>
            <dt className="col-sm-4">Stock</dt>
            <dd className="col-sm-8">
              {p.stock} {critico && <Badge text="Crítico" variant="danger" />}
            </dd>
            <dt className="col-sm-4">Stock crítico</dt>
            <dd className="col-sm-8">{p.stockCritico}</dd>
          </dl>
        </div>
      </div>
    </>
  );
}

export default AdminProductoDetallePage;