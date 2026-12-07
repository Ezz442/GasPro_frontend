import { useState } from 'react';
import FormField from '../../components/molecules/FormField.jsx';
import Button from '../../components/atoms/Button.jsx';
import { validarCorreo, validarObligatorio, validarMaximo } from '../../utils/validations.js';

const VACIO = { nombre: '', correo: '', comentario: '' };
const MAX_COMENTARIO = 500;

// Reglas del Anexo 1 para Contacto
function validarContacto(datos) {
  const e = {};
  if (!validarObligatorio(datos.nombre)) e.nombre = 'El nombre es obligatorio';
  else if (!validarMaximo(datos.nombre, 100)) e.nombre = 'El nombre admite máximo 100 caracteres';

  if (!validarObligatorio(datos.correo)) e.correo = 'El correo es obligatorio';
  else if (!validarMaximo(datos.correo, 100)) e.correo = 'El correo admite máximo 100 caracteres';
  else if (!validarCorreo(datos.correo))
    e.correo = 'Ingresa un correo válido (duoc.cl, profesor.duoc.cl o gmail.com)';

  if (!validarObligatorio(datos.comentario)) e.comentario = 'El comentario es obligatorio';
  else if (!validarMaximo(datos.comentario, MAX_COMENTARIO))
    e.comentario = `El comentario admite máximo ${MAX_COMENTARIO} caracteres`;
  return e;
}

function ContactoPage() {
  const [datos, setDatos] = useState(VACIO);
  const [tocados, setTocados] = useState({});
  const [intentoEnviar, setIntentoEnviar] = useState(false);
  const [exito, setExito] = useState(false);

  const cambiar = (e) => {
    const { name, value } = e.target;
    setDatos((prev) => ({ ...prev, [name]: value }));
    setTocados((prev) => ({ ...prev, [name]: true }));
    setExito(false);
  };

  // Validación en tiempo real: cada error se muestra apenas se edita el campo o al intentar enviar
  const todos = validarContacto(datos);
  const errores = Object.fromEntries(
    Object.entries(todos).filter(([campo]) => intentoEnviar || tocados[campo])
  );

  const enviar = (e) => {
    e.preventDefault();
    setIntentoEnviar(true);
    if (Object.keys(todos).length > 0) return;

    // Al enviar bien se limpia el formulario y se vuelve al estado inicial
    setExito(true);
    setDatos(VACIO);
    setTocados({});
    setIntentoEnviar(false);
  };

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-lg-7">
        <h1 className="h3 mb-3">Contacto</h1>
        <p className="text-muted">¿Dudas sobre un pedido o un producto? Escríbenos.</p>

        {exito && (
          <div className="alert alert-success" role="status">
            ¡Gracias! Recibimos tu mensaje y te responderemos pronto.
          </div>
        )}

        <form onSubmit={enviar} noValidate>
          <FormField id="nombre" label="Nombre" maxLength={100} value={datos.nombre} onChange={cambiar} error={errores.nombre} required />
          <FormField id="correo" label="Correo" type="email" placeholder="nombre@gmail.com" maxLength={100} value={datos.correo} onChange={cambiar} error={errores.correo} required />
          <FormField
            id="comentario"
            label="Comentario"
            as="textarea"
            maxLength={MAX_COMENTARIO}
            value={datos.comentario}
            onChange={cambiar}
            error={errores.comentario}
            required
            className="mb-1"
          />
          <div className="form-text text-end mb-3">
            {`${datos.comentario.length}/${MAX_COMENTARIO} caracteres`}
          </div>
          <Button label="Enviar mensaje" type="submit" />
        </form>
      </div>
    </div>
  );
}

export default ContactoPage;
