import { useState } from 'react';
import FormField from '../molecules/FormField.jsx';
import Button from '../atoms/Button.jsx';
import ErrorMessage from '../common/ErrorMessage.jsx';
import {
  validarCorreo,
  validarObligatorio,
  validarClave,
  validarMaximo,
} from '../../utils/validations.js';

// Reglas del Anexo 1: correo requerido (máx. 100, dominios permitidos) y contraseña de 4 a 10
function validarLogin({ correo, clave }) {
  const e = {};
  if (!validarObligatorio(correo)) e.correo = 'El correo es obligatorio';
  else if (!validarMaximo(correo, 100)) e.correo = 'El correo admite máximo 100 caracteres';
  else if (!validarCorreo(correo))
    e.correo = 'Ingresa un correo válido (duoc.cl, profesor.duoc.cl o gmail.com)';

  if (!validarObligatorio(clave)) e.clave = 'La contraseña es obligatoria';
  else if (!validarClave(clave)) e.clave = 'La contraseña debe tener entre 4 y 10 caracteres';
  return e;
}

function LoginForm({ onSubmit, errorGeneral = '' }) {
  const [datos, setDatos] = useState({ correo: '', clave: '' });
  const [tocados, setTocados] = useState({});
  const [enviado, setEnviado] = useState(false);

  const cambiar = (e) => {
    const { name, value } = e.target;
    setDatos((prev) => ({ ...prev, [name]: value }));
    setTocados((prev) => ({ ...prev, [name]: true }));
  };

  // Validación en tiempo real: cada error se muestra apenas se edita el campo o al intentar enviar
  const todos = validarLogin(datos);
  const errores = Object.fromEntries(
    Object.entries(todos).filter(([campo]) => enviado || tocados[campo])
  );

  const enviar = (e) => {
    e.preventDefault();
    setEnviado(true);
    if (Object.keys(todos).length === 0) onSubmit(datos.correo.trim(), datos.clave);
  };

  return (
    <form onSubmit={enviar} noValidate>
      <ErrorMessage message={errorGeneral} />
      <FormField
        id="correo"
        label="Correo electrónico"
        type="email"
        autoComplete="email"
        placeholder="nombre@gmail.com"
        maxLength={100}
        value={datos.correo}
        onChange={cambiar}
        error={errores.correo}
        required
      />
      <FormField
        id="clave"
        label="Contraseña"
        type="password"
        autoComplete="current-password"
        maxLength={10}
        value={datos.clave}
        onChange={cambiar}
        error={errores.clave}
        required
      />
      <Button label="Iniciar sesión" type="submit" className="w-100" />
    </form>
  );
}

export default LoginForm;
