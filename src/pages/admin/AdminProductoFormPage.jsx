import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import FormField from '../../components/molecules/FormField.jsx';
import Button from '../../components/atoms/Button.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import { useProductos } from '../../hooks/useProductos.js';
import { useCatalogo } from '../../hooks/useCatalogo.js';
import { validarObligatorio, validarNumeroNoNegativo } from '../../utils/validations.js';

const VACIO = {
  codigo: '',
  nombre: '',
  categoriaId: '',
  descripcion: '',
  unidad: 'Unidad',
  precioResidencial: '',
  precioComercial: '',
  stock: '',
  stockCritico: '',
  descuento: '0',
  imagen: '',
};

function ProductoForm({ existente, categorias }) {
  const navigate = useNavigate();
  const { crear, actualizar } = useProductos();
  const editando = Boolean(existente);

  const [form, setForm] = useState(() =>
    existente
      ? Object.fromEntries(Object.keys(VACIO).map((k) => [k, String(existente[k] ?? VACIO[k])]))
      : { ...VACIO, categoriaId: categorias[0] ? String(categorias[0].id) : '' }
  );
  const [tocados, setTocados] = useState({});
  const [enviado, setEnviado] = useState(false);
  const [errorGeneral, setErrorGeneral] = useState('');

  const cambiar = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setTocados((prev) => ({ ...prev, [name]: true }));
    setErrorGeneral('');
  };

  const validar = () => {
    const e = {};
    if (!editando) {
      if (!validarObligatorio(form.codigo)) e.codigo = 'El código es obligatorio';
      else if (form.codigo.trim().length < 3) e.codigo = 'El código debe tener al menos 3 caracteres';
      else if (form.codigo.trim().length > 10) e.codigo = 'El código admite máximo 10 caracteres';
    }
    if (!validarObligatorio(form.nombre)) e.nombre = 'El nombre es obligatorio';
    else if (form.nombre.trim().length > 100) e.nombre = 'El nombre admite máximo 100 caracteres';
    if (!validarObligatorio(form.categoriaId)) e.categoriaId = 'Selecciona una categoría';
    if (form.descripcion.trim().length > 500) e.descripcion = 'La descripción admite máximo 500 caracteres';
    if (form.stockCritico !== '' && !validarNumeroNoNegativo(form.stockCritico)) {
      e.stockCritico = 'Ingresa un número válido (0 o mayor)';
    }
    ['precioResidencial', 'precioComercial', 'stock'].forEach((campo) => {
      if (!validarNumeroNoNegativo(form[campo])) e[campo] = 'Ingresa un número válido (0 o mayor)';
    });
    if (form.imagen.trim().length > 100) e.imagen = 'La imagen admite máximo 100 caracteres';
    const desc = Number(form.descuento);
    if (!validarNumeroNoNegativo(form.descuento) || desc > 90) e.descuento = 'El descuento debe estar entre 0 y 90';
    return e;
  };

  // Se valida en cada cambio; cada error se muestra si el campo ya fue editado o si se intentó guardar
  const todos = validar();
  const errores = Object.fromEntries(
    Object.entries(todos).filter(([campo]) => enviado || tocados[campo])
  );

  const guardar = async (ev) => {
    ev.preventDefault();
    setEnviado(true);
    if (Object.keys(todos).length > 0) return;

    // Formato que espera la API (ProductoRequest)
    const datos = {
      codigo: form.codigo.trim().toUpperCase(),
      nombre: form.nombre.trim(),
      descripcion: form.descripcion.trim(),
      unidad: form.unidad,
      precioResidencial: Number(form.precioResidencial),
      precioComercial: Number(form.precioComercial),
      stock: Number(form.stock),
      stockCritico: Number(form.stockCritico),
      descuento: Number(form.descuento),
      imagen: form.imagen.trim() || null,
      categoriaId: Number(form.categoriaId),
    };

    const resultado = editando ? await actualizar(existente.codigo, datos) : await crear(datos);
    if (!resultado.ok) {
      setErrorGeneral(resultado.error);
      return;
    }
    navigate('/admin/productos');
  };

  return (
    <>
      <h1 className="h3 mb-3">{editando ? `Editar producto ${existente.codigo}` : 'Nuevo producto'}</h1>
      <form onSubmit={guardar} noValidate className="card card-body shadow-sm">
        <ErrorMessage message={errorGeneral} />
        <div className="row">
          <div className="col-md-4">
            <FormField id="codigo" label="Código" maxLength={10} value={form.codigo} onChange={cambiar} error={errores.codigo} disabled={editando} required />
          </div>
          <div className="col-md-8">
            <FormField id="nombre" label="Nombre" maxLength={100} value={form.nombre} onChange={cambiar} error={errores.nombre} required />
          </div>
          <div className="col-md-6">
            <FormField
              id="categoriaId"
              label="Categoría"
              options={categorias.map((c) => ({ value: String(c.id), label: c.nombre }))}
              value={form.categoriaId}
              onChange={cambiar}
              error={errores.categoriaId}
              required
            />
          </div>
          <div className="col-md-6">
            <FormField id="unidad" label="Unidad" options={['Unidad', 'Kit']} value={form.unidad} onChange={cambiar} />
          </div>
        </div>
        <FormField id="descripcion" label="Descripción" as="textarea" value={form.descripcion} onChange={cambiar} error={errores.descripcion} maxLength={500} />
        <FormField id="imagen" label="Imagen (nombre de archivo o URL, opcional)" placeholder="CL001.jpg" value={form.imagen} onChange={cambiar} error={errores.imagen} maxLength={100} />
        <div className="row">
          <div className="col-md-4">
            <FormField id="precioResidencial" label="Precio residencial" type="number" min="0" value={form.precioResidencial} onChange={cambiar} error={errores.precioResidencial} required />
          </div>
          <div className="col-md-4">
            <FormField id="precioComercial" label="Precio comercial" type="number" min="0" value={form.precioComercial} onChange={cambiar} error={errores.precioComercial} required />
          </div>
          <div className="col-md-4">
            <FormField id="descuento" label="Descuento (%)" type="number" min="0" max="90" value={form.descuento} onChange={cambiar} error={errores.descuento} />
          </div>
          <div className="col-md-6">
            <FormField id="stock" label="Stock" type="number" min="0" value={form.stock} onChange={cambiar} error={errores.stock} required />
          </div>
          <div className="col-md-6">
            <FormField id="stockCritico" label="Stock crítico" type="number" min="0" value={form.stockCritico} onChange={cambiar} error={errores.stockCritico} />
          </div>
        </div>
        <div className="d-flex gap-2">
          <Button label="Guardar" type="submit" />
          <Link to="/admin/productos" className="btn btn-outline-secondary">
            Cancelar
          </Link>
        </div>
      </form>
    </>
  );
}

// Espera a que el catalogo cargue antes de mostrar el formulario
function AdminProductoFormPage() {
  const { codigo } = useParams();
  const { productos, cargando } = useProductos();
  const { categorias } = useCatalogo();

  if (cargando) return <p className="text-muted">Cargando...</p>;

  const existente = codigo ? productos.find((p) => p.codigo === codigo) : null;
  if (codigo && !existente) {
    return (
      <div className="alert alert-warning">
        Producto no encontrado. <Link to="/admin/productos">Volver a productos</Link>
      </div>
    );
  }

  return <ProductoForm key={codigo ?? 'nuevo'} existente={existente} categorias={categorias} />;
}

export default AdminProductoFormPage;