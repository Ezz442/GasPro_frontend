import { render, screen, fireEvent } from '@testing-library/react';
import CheckoutForm from '../components/organisms/CheckoutForm.jsx';

const cliente = {
  nombre: 'Fernanda',
  apellidos: 'Núñez Soto',
  correo: 'fer.nunez@gmail.com',
  calle: 'Camino Real 890',
  region: 'Región de Ñuble',
  comuna: 'Bulnes',
};

describe('CheckoutForm', () => {
  it('precarga los datos del cliente cuando hay sesión', () => {
    render(<CheckoutForm total={12000} datosIniciales={cliente} onSubmit={() => {}} />);
    expect(screen.getByLabelText(/^Nombre/).value).toBe('Fernanda');
    expect(screen.getByLabelText(/^Calle/).value).toBe('Camino Real 890');
    expect(screen.getByLabelText(/^Comuna/).value).toBe('Bulnes');
  });

  it('envía los datos al pagar', () => {
    const onSubmit = jasmine.createSpy('onSubmit');
    render(<CheckoutForm total={12000} datosIniciales={cliente} onSubmit={onSubmit} />);
    fireEvent.click(screen.getByText(/Pagar ahora/));
    expect(onSubmit).toHaveBeenCalledWith(jasmine.objectContaining({ nombre: 'Fernanda' }));
  });

  it('muestra errores y no envía si faltan datos (error)', () => {
    const onSubmit = jasmine.createSpy('onSubmit');
    render(<CheckoutForm total={12000} onSubmit={onSubmit} />);
    fireEvent.click(screen.getByText(/Pagar ahora/));
    expect(screen.getByText('El nombre es obligatorio')).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('oculta la dirección con "Retiro en tienda" (renderizado condicional)', () => {
    render(<CheckoutForm total={12000} datosIniciales={cliente} onSubmit={() => {}} />);
    fireEvent.change(screen.getByLabelText(/Opción de entrega/), { target: { value: 'Retiro en tienda' } });
    expect(screen.queryByLabelText(/^Calle/)).toBeNull();
  });

  it('T13 · valida en tiempo real el correo mientras se escribe', () => {
    render(<CheckoutForm total={12000} onSubmit={() => {}} />);
    expect(screen.queryByText(/correo válido/)).toBeNull();
    fireEvent.change(screen.getByLabelText(/^Correo/), { target: { value: 'ana@yahoo.com' } });
    expect(screen.getByText(/correo válido/)).toBeTruthy();
  });

  it('T13 · respeta los máximos de nombre y calle', () => {
    const onSubmit = jasmine.createSpy('onSubmit');
    render(<CheckoutForm total={12000} datosIniciales={cliente} onSubmit={onSubmit} />);
    fireEvent.change(screen.getByLabelText(/^Nombre/), { target: { value: 'a'.repeat(51) } });
    fireEvent.change(screen.getByLabelText(/^Calle/), { target: { value: 'a'.repeat(201) } });

    expect(screen.getByText('El nombre admite máximo 50 caracteres')).toBeTruthy();
    expect(screen.getByText('La calle admite máximo 200 caracteres')).toBeTruthy();
    fireEvent.click(screen.getByText(/Pagar ahora/));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('T13 · con "Retiro en tienda" no exige la calle y permite pagar', () => {
    const onSubmit = jasmine.createSpy('onSubmit');
    render(<CheckoutForm total={12000} datosIniciales={{ ...cliente, calle: '' }} onSubmit={onSubmit} />);
    fireEvent.change(screen.getByLabelText(/Opción de entrega/), { target: { value: 'Retiro en tienda' } });
    fireEvent.click(screen.getByText(/Pagar ahora/));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('T13 · al cambiar la región se cargan solo sus comunas', () => {
    render(<CheckoutForm total={12000} datosIniciales={cliente} onSubmit={() => {}} />);
    fireEvent.change(screen.getByLabelText(/^Región/), { target: { value: 'Región del Biobío' } });
    const comunas = [...screen.getByLabelText(/^Comuna/).options].map((o) => o.value);
    expect(comunas).toContain('Concepción');
    expect(comunas).not.toContain('Chillán');
  });
});
