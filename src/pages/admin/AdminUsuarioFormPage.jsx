import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import FormField from '../../components/molecules/FormField.jsx';
import Button from '../../components/atoms/Button.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import { listarUsuarios, crearUsuario, actualizarUsuario } from '../../api/usuariosApi.js';
import { regiones } from '../../data/data.js';
import {
  validarCorreo,
  validarRut,
  validarClave,
  validarObligatorio,
  validarMaximo,
  validarFechaNacimiento,
  hoyISO,
} from '../../utils/validations.js';

const REGION_INICIAL = Object.keys(regiones)[0];

const VACIO = {
  run: '',
  nombre: '',
  apellidos: '',
  correo: '',
  clave: '',
  tipo: 'Cliente',
  region: REGION_INICIAL,
  comuna: regiones[REGION_INICIAL][0],
  direccion: '',
  fechaNacimiento: '',
};

// Al editar, la clave queda vacia: si no se escribe una nueva, no se cambia
const formularioInicial = (existente) => {
  if (!existente) return VACIO;
  const region = regiones[existente.region] ? existente.region : REGION_INICIAL;
  const comuna = regiones[region].includes(existente.comuna) ? existente.comuna : regiones[region][0];
  return {
    ...VACIO,
    ...existente,
    region,
    comuna,
    direccion: existente.direccion ?? '',
    fechaNacimiento: existente.fechaNacimiento ?? '',
    clave: '',
  };
};

function UsuarioForm({ existente }) {
  const navigate = useNavigate();
  const editando = Boolean(existente);

  const [form, setForm] = useState(() => formularioInicial(existente));
  const [tocados, setTocados] = useState({});
  const [enviado, setEnviado] = useState(false);
  const [errorGeneral, setErrorGeneral] = useState('');

  const cambiar = (e) => {
    const { name, value } = e.target;
    setForm((prev) =>
      name === 'region'
        ? { ...prev, region: value, comuna: regiones[value][0] }
        : { ...prev, [name]: value }
    );
    setTocados((prev) => ({ ...prev, [name]: true }));
    setErrorGeneral('');
  };

  // Reglas del Anexo 1 para usuarios
  const validar = () => {
    const e = {};
    if (!editando && !validarRut(form.run)) e.run = 'RUN inválido (sin puntos ni guion, ej: 19011022K)';

    if (!validarObligatorio(form.nombre)) e.nombre = 'El nombre es obligatorio';
    else if (!validarMaximo(form.nombre, 50)) e.nombre = 'El nombre admite máximo 50 caracteres';

    if (!validarObligatorio(form.apellidos)) e.apellidos = 'Los apellidos son obligatorios';
    else if (!validarMaximo(form.apellidos, 100)) e.apellidos = 'Los apellidos admiten máximo 100 caracteres';

    if (!validarObligatorio(form.correo)) e.correo = 'El correo es obligatorio';
    else if (!validarMaximo(form.correo, 100)) e.correo = 'El correo admite máximo 100 caracteres';
    else if (!validarCorreo(form.correo)) e.correo = 'Correo inválido (duoc.cl, profesor.duoc.cl o gmail.com)';

    if ((!editando || form.clave) && !validarClave(form.clave)) {
      e.clave = 'La contraseña debe tener entre 4 y 10 caracteres';
    }
    if (!validarFechaNacimiento(form.fechaNacimiento)) {
      e.fechaNacimiento = 'Ingresa una fecha válida anterior a hoy';
    }

    if (!validarObligatorio(form.direccion)) e.direccion = 'La dirección es obligatoria';
    else if (!validarMaximo(form.direccion, 300)) e.direccion = 'La dirección admite máximo 300 caracteres';
    return e;
  };

  // Validación en tiempo real: cada error se muestra apenas se edita el campo o al intentar guardar
  const todos = validar();
  const errores = Object.fromEntries(
    Object.entries(todos).filter(([campo]) => enviado || tocados[campo])
  );

  const guardar = async (ev) => {
    ev.preventDefault();
    setEnviado(true);
    if (Object.keys(todos).length > 0) return;

    const datos = { ...form, run: form.run.trim().toUpperCase() };
    const resultado = editando
      ? await actualizarUsuario(existente.id, datos)
      : await crearUsuario(datos);
    if (!resultado.ok) {
      setErrorGeneral(resultado.error);
      return;
    }
    navigate('/admin/usuarios');
  };

  return (
    <>
      <h1 className="h3 mb-3">{editando ? 'Editar usuario' : 'Nuevo usuario'}</h1>
      <form onSubmit={guardar} noValidate className="card card-body shadow-sm">
        <ErrorMessage message={errorGeneral} />
        <div className="row">
          <div className="col-md-6">
            <FormField id="run" label="RUN" placeholder="19011022K" maxLength={9} value={form.run} onChange={cambiar} error={errores.run} disabled={editando} required />
          </div>
          <div className="col-md-6">
            <FormField id="tipo" label="Tipo de usuario" options={['Administrador', 'Vendedor', 'Cliente']} value={form.tipo} onChange={cambiar} />
          </div>
          <div className="col-md-6">
            <FormField id="nombre" label="Nombre" maxLength={50} value={form.nombre} onChange={cambiar} error={errores.nombre} required />
          </div>
          <div className="col-md-6">
            <FormField id="apellidos" label="Apellidos" maxLength={100} value={form.apellidos} onChange={cambiar} error={errores.apellidos} required />
          </div>
          <div className="col-md-6">
            <FormField id="correo" label="Correo" type="email" maxLength={100} value={form.correo} onChange={cambiar} error={errores.correo} required />
          </div>
          <div className="col-md-6">
            <FormField
              id="clave"
              label={editando ? 'Contraseña (vacía = no cambiarla)' : 'Contraseña'}
              type="password"
              autoComplete="new-password"
              maxLength={10}
              value={form.clave}
              onChange={cambiar}
              error={errores.clave}
              required={!editando}
            />
          </div>
          <div className="col-md-6">
            <FormField id="fechaNacimiento" label="Fecha de nacimiento (opcional)" type="date" max={hoyISO()} value={form.fechaNacimiento} onChange={cambiar} error={errores.fechaNacimiento} />
          </div>
          <div className="col-md-6" />
          <div className="col-md-6">
            <FormField id="region" label="Región" options={Object.keys(regiones)} value={form.region} onChange={cambiar} />
          </div>
          <div className="col-md-6">
            <FormField id="comuna" label="Comuna" options={regiones[form.region]} value={form.comuna} onChange={cambiar} />
          </div>
        </div>
        <FormField id="direccion" label="Dirección" maxLength={300} value={form.direccion} onChange={cambiar} error={errores.direccion} required />
        <div className="d-flex gap-2">
          <Button label="Guardar" type="submit" />
          <Link to="/admin/usuarios" className="btn btn-outline-secondary">
            Cancelar
          </Link>
        </div>
      </form>
    </>
  );
}

// Al editar se busca el usuario por RUN en la lista que entrega la API
function AdminUsuarioFormPage() {
  const { run } = useParams();
  const [existente, setExistente] = useState(null);
  const [cargando, setCargando] = useState(Boolean(run));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!run) return undefined;
    let activo = true;
    listarUsuarios().then((r) => {
      if (!activo) return;
      if (r.ok) setExistente(r.usuarios.find((u) => u.run === run) ?? null);
      else setError(r.error);
      setCargando(false);
    });
    return () => {
      activo = false;
    };
  }, [run]);

  if (cargando) return <p className="text-muted">Cargando...</p>;

  if (run && !existente) {
    return (
      <div className="alert alert-warning">
        {error || 'Usuario no encontrado.'} <Link to="/admin/usuarios">Volver a usuarios</Link>
      </div>
    );
  }

  return <UsuarioForm key={run ?? 'nuevo'} existente={existente} />;
}

export default AdminUsuarioFormPage;