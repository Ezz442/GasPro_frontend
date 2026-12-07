import { render, screen } from '@testing-library/react';
import FormField from '../components/molecules/FormField.jsx';
import Badge from '../components/atoms/Badge.jsx';
import ErrorMessage from '../components/common/ErrorMessage.jsx';
import { formatearPrecio, formatearFecha } from '../utils/formatters.js';

describe('Componentes base y formateadores', () => {
  it('T14 · FormField muestra la etiqueta, el asterisco de requerido y el error', () => {
    render(<FormField id="nombre" label="Nombre" value="" onChange={() => {}} error="El nombre es obligatorio" required />);
    expect(screen.getByLabelText(/Nombre/).className).toContain('is-invalid');
    expect(screen.getByText('*')).toBeTruthy();
    expect(screen.getByText('El nombre es obligatorio')).toBeTruthy();
  });

  it('T14 · FormField con options dibuja un select con cada opción', () => {
    render(<FormField id="tipo" label="Tipo" options={['Cliente', 'Vendedor']} value="Cliente" onChange={() => {}} />);
    const select = screen.getByLabelText('Tipo');
    expect(select.tagName).toBe('SELECT');
    expect(select.options.length).toBe(2);
  });

  it('T14 · FormField con as="textarea" dibuja un área de texto sin error', () => {
    render(<FormField id="comentario" label="Comentario" as="textarea" value="" onChange={() => {}} />);
    const area = screen.getByLabelText('Comentario');
    expect(area.tagName).toBe('TEXTAREA');
    expect(area.className).not.toContain('is-invalid');
  });

  it('T14 · Badge usa el color recibido por props', () => {
    render(<Badge text="Administrador" variant="danger" />);
    expect(screen.getByText('Administrador').className).toContain('bg-danger');
  });

  it('T14 · ErrorMessage solo se muestra cuando recibe un mensaje (condicional)', () => {
    const { rerender } = render(<ErrorMessage message="" />);
    expect(screen.queryByRole('alert')).toBeNull();
    rerender(<ErrorMessage message="No se pudo conectar con el servidor" />);
    expect(screen.getByRole('alert').textContent).toBe('No se pudo conectar con el servidor');
  });

  it('T14 · formatearPrecio y formatearFecha manejan valores inválidos (borde)', () => {
    expect(formatearPrecio(1234567)).toBe('$1.234.567');
    expect(formatearPrecio('abc')).toBe('$0');
    expect(formatearFecha('no-es-fecha')).toBe('');
  });
});
