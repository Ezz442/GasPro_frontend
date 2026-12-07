import { useState } from 'react';
import FormField from '../molecules/FormField.jsx';
import Button from '../atoms/Button.jsx';
import { regiones } from '../../data/data.js';
import { validarCorreo, validarObligatorio, validarMaximo } from '../../utils/validations.js';
import { formatearPrecio } from '../../utils/formatters.js';

const REGION_INICIAL = Object.keys(regiones)[0];

// Si hay sesión iniciada, la página pasa `datosIniciales` y el formulario se precarga
function CheckoutForm({ total, datosIniciales = {}, onSubmit }) {
  const [datos, setDatos] = useState(() => {
    const region = datosIniciales.region || REGION_INICIAL;
    return {
      nombre: '',
      apellidos: '',
      correo: '',
      calle: '',
      departamento: '',
      indicaciones: '',
      entrega: 'Despacho a domicilio',
      metodoPago: 'tarjeta',
      ...datosIniciales,
      region,
      comuna: datosIniciales.comuna || regiones[region][0],
    };
  });
  const [tocados, setTocados] = useState({});
  const [intentoPagar, setIntentoPagar] = useState(false);

  const despacho = datos.entrega === 'Despacho a domicilio';

  const cambiar = (e) => {
    const { name, value } = e.target;
    setDatos((prev) =>
      name === 'region'
        ? { ...prev, region: value, comuna: regiones[value][0] }
        : { ...prev, [name]: value }
    );
    setTocados((prev) => ({ ...prev, [name]: true }));
  };

  // Máximos iguales a los del usuario y a las columnas de la tabla boleta
  const validar = () => {
    const e = {};
    if (!validarObligatorio(datos.nombre)) e.nombre = 'El nombre es obligatorio';
    else if (!validarMaximo(datos.nombre, 50)) e.nombre = 'El nombre admite máximo 50 caracteres';

    if (!validarObligatorio(datos.apellidos)) e.apellidos = 'Los apellidos son obligatorios';
    else if (!validarMaximo(datos.apellidos, 100)) e.apellidos = 'Los apellidos admiten máximo 100 caracteres';

    if (!validarObligatorio(datos.correo)) e.correo = 'El correo es obligatorio';
    else if (!validarMaximo(datos.correo, 100)) e.correo = 'El correo admite máximo 100 caracteres';
    else if (!validarCorreo(datos.correo))
      e.correo = 'Ingresa un correo válido (duoc.cl, profesor.duoc.cl o gmail.com)';

    // La dirección solo se valida con despacho a domicilio
    if (despacho) {
      if (!validarObligatorio(datos.calle)) e.calle = 'La calle es obligatoria';
      else if (!validarMaximo(datos.calle, 200)) e.calle = 'La calle admite máximo 200 caracteres';
      if (!validarMaximo(datos.departamento, 50)) e.departamento = 'El departamento admite máximo 50 caracteres';
      if (!validarMaximo(datos.indicaciones, 255)) e.indicaciones = 'Las indicaciones admiten máximo 255 caracteres';
    }
    return e;
  };

  // Validación en tiempo real: cada error se muestra apenas se edita el campo o al intentar pagar
  const todos = validar();
  const errores = Object.fromEntries(
    Object.entries(todos).filter(([campo]) => intentoPagar || tocados[campo])
  );

  const enviar = (ev) => {
    ev.preventDefault();
    setIntentoPagar(true);
    if (Object.keys(todos).length === 0) onSubmit(datos);
  };

  return (
    <form onSubmit={enviar} noValidate>
      <h5 className="mt-3">Información del cliente</h5>
      <div className="row">
        <div className="col-md-6">
          <FormField id="nombre" label="Nombre" maxLength={50} value={datos.nombre} onChange={cambiar} error={errores.nombre} required />
        </div>
        <div className="col-md-6">
          <FormField id="apellidos" label="Apellidos" maxLength={100} value={datos.apellidos} onChange={cambiar} error={errores.apellidos} required />
        </div>
        <div className="col-12">
          <FormField id="correo" label="Correo" type="email" maxLength={100} value={datos.correo} onChange={cambiar} error={errores.correo} required />
        </div>
      </div>

      <h5 className="mt-3">Entrega</h5>
      <FormField
        id="entrega"
        label="Opción de entrega"
        options={['Despacho a domicilio', 'Retiro en tienda']}
        value={datos.entrega}
        onChange={cambiar}
      />

      {despacho && (
        <>
          <div className="row">
            <div className="col-md-8">
              <FormField id="calle" label="Calle" maxLength={200} value={datos.calle} onChange={cambiar} error={errores.calle} required />
            </div>
            <div className="col-md-4">
              <FormField id="departamento" label="Departamento (opcional)" placeholder="Ej: 603" maxLength={50} value={datos.departamento} onChange={cambiar} error={errores.departamento} />
            </div>
            <div className="col-md-6">
              <FormField id="region" label="Región" options={Object.keys(regiones)} value={datos.region} onChange={cambiar} />
            </div>
            <div className="col-md-6">
              <FormField id="comuna" label="Comuna" options={regiones[datos.region]} value={datos.comuna} onChange={cambiar} />
            </div>
          </div>
          <FormField
            id="indicaciones"
            label="Indicaciones para la entrega (opcional)"
            as="textarea"
            placeholder="Ej: Entre calles, color del edificio, no tiene timbre."
            maxLength={255}
            value={datos.indicaciones}
            onChange={cambiar}
            error={errores.indicaciones}
          />
        </>
      )}

      <h5 className="mt-3">Pago</h5>
      <FormField
        id="metodoPago"
        label="Método de pago"
        options={[
          { value: 'tarjeta', label: 'Tarjeta (simulada)' },
          { value: 'rechazado', label: 'Simular pago rechazado' },
        ]}
        value={datos.metodoPago}
        onChange={cambiar}
      />

      <div className="text-end">
        <Button label={`Pagar ahora ${formatearPrecio(total)}`} type="submit" variant="success" />
      </div>
    </form>
  );
}

export default CheckoutForm;