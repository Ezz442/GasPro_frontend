import { useState } from 'react';
import FormField from '../molecules/FormField.jsx';
import Button from '../atoms/Button.jsx';
import ErrorMessage from '../common/ErrorMessage.jsx';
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

// Reglas del Anexo 1 para el registro (iguales al crear usuario en el admin)
function validarRegistro(datos) {
  const e = {};
  if (!validarRut(datos.run)) e.run = 'RUN inválido (sin puntos ni guion, ej: 19011022K)';

  if (!validarObligatorio(datos.nombre)) e.nombre = 'El nombre es obligatorio';
  else if (!validarMaximo(datos.nombre, 50)) e.nombre = 'El nombre admite máximo 50 caracteres';

  if (!validarObligatorio(datos.apellidos)) e.apellidos = 'Los apellidos son obligatorios';
  else if (!validarMaximo(datos.apellidos, 100)) e.apellidos = 'Los apellidos admiten máximo 100 caracteres';

  if (!validarObligatorio(datos.correo)) e.correo = 'El correo es obligatorio';
  else if (!validarMaximo(datos.correo, 100)) e.correo = 'El correo admite máximo 100 caracteres';
  else if (!validarCorreo(datos.correo))
    e.correo = 'Ingresa un correo válido (duoc.cl, profesor.duoc.cl o gmail.com)';

  if (!validarClave(datos.clave)) e.clave = 'La contraseña debe tener entre 4 y 10 caracteres';
  if (datos.confirmar !== datos.clave) e.confirmar = 'Las contraseñas no coinciden';

  if (!validarFechaNacimiento(datos.fechaNacimiento))
    e.fechaNacimiento = 'Ingresa una fecha válida anterior a hoy';

  if (!validarObligatorio(datos.direccion)) e.direccion = 'La dirección es obligatoria';
  else if (!validarMaximo(datos.direccion, 300)) e.direccion = 'La dirección admite máximo 300 caracteres';
  return e;
}

function RegistrationForm({ onSubmit, errorGeneral = '' }) {
  const [datos, setDatos] = useState({
    run: '',
    nombre: '',
    apellidos: '',
    correo: '',
    clave: '',
    confirmar: '',
    fechaNacimiento: '',
    region: REGION_INICIAL,
    comuna: regiones[REGION_INICIAL][0],
    direccion: '',
  });
  const [tocados, setTocados] = useState({});
  const [enviado, setEnviado] = useState(false);

  const cambiar = (e) => {
    const { name, value } = e.target;
    setDatos((prev) =>
      name === 'region'
        ? { ...prev, region: value, comuna: regiones[value][0] }
        : { ...prev, [name]: value }
    );
    setTocados((prev) => ({ ...prev, [name]: true }));
  };

  // Validación en tiempo real: cada error se muestra apenas se edita el campo o al intentar enviar
  const todos = validarRegistro(datos);
  const errores = Object.fromEntries(
    Object.entries(todos).filter(([campo]) => enviado || tocados[campo])
  );

  const enviar = (ev) => {
    ev.preventDefault();
    setEnviado(true);
    if (Object.keys(todos).length === 0) {
      const { confirmar, ...paraGuardar } = datos; // eslint-disable-line no-unused-vars
      onSubmit(paraGuardar);
    }
  };

  return (
    <form onSubmit={enviar} noValidate>
      <ErrorMessage message={errorGeneral} />
      <div className="row">
        <div className="col-md-6">
          <FormField id="run" label="RUN" placeholder="19011022K" maxLength={9} value={datos.run} onChange={cambiar} error={errores.run} required />
        </div>
        <div className="col-md-6">
          <FormField id="correo" label="Correo electrónico" type="email" autoComplete="email" maxLength={100} value={datos.correo} onChange={cambiar} error={errores.correo} required />
        </div>
        <div className="col-md-6">
          <FormField id="nombre" label="Nombre" autoComplete="given-name" maxLength={50} value={datos.nombre} onChange={cambiar} error={errores.nombre} required />
        </div>
        <div className="col-md-6">
          <FormField id="apellidos" label="Apellidos" autoComplete="family-name" maxLength={100} value={datos.apellidos} onChange={cambiar} error={errores.apellidos} required />
        </div>
        <div className="col-md-6">
          <FormField id="clave" label="Contraseña" type="password" autoComplete="new-password" maxLength={10} value={datos.clave} onChange={cambiar} error={errores.clave} required />
        </div>
        <div className="col-md-6">
          <FormField id="confirmar" label="Confirmar contraseña" type="password" autoComplete="new-password" maxLength={10} value={datos.confirmar} onChange={cambiar} error={errores.confirmar} required />
        </div>
        <div className="col-md-6">
          <FormField id="fechaNacimiento" label="Fecha de nacimiento (opcional)" type="date" max={hoyISO()} value={datos.fechaNacimiento} onChange={cambiar} error={errores.fechaNacimiento} />
        </div>
        <div className="col-md-6" />
        <div className="col-md-6">
          <FormField id="region" label="Región" options={Object.keys(regiones)} value={datos.region} onChange={cambiar} />
        </div>
        <div className="col-md-6">
          <FormField id="comuna" label="Comuna" options={regiones[datos.region]} value={datos.comuna} onChange={cambiar} />
        </div>
      </div>
      <FormField id="direccion" label="Dirección" autoComplete="street-address" maxLength={300} value={datos.direccion} onChange={cambiar} error={errores.direccion} required />
      <Button label="Crear cuenta" type="submit" className="w-100" />
    </form>
  );
}

export default RegistrationForm;
