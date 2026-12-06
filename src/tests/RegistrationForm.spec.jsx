import { render, screen, fireEvent } from '@testing-library/react';
import RegistrationForm from '../components/organisms/RegistrationForm.jsx';

const escribir = (etiqueta, valor) =>
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });

const llenar = (confirmar) => {
  escribir(/^RUN/, '123456785');
  escribir(/^Nombre/, 'Ana');
  escribir(/^Apellidos/, 'Pérez Mora');
  escribir(/Correo electrónico/, 'ana@gmail.com');
  escribir(/^Contraseña/, 'secreta1');
  escribir(/Confirmar contraseña/, confirmar);
  escribir(/^Dirección/, 'Calle 123');
};

describe('RegistrationForm', () => {
  it('muestra error si las contraseñas no coinciden', () => {
    const onSubmit = jasmine.createSpy('onSubmit');
    render(<RegistrationForm onSubmit={onSubmit} />);
    llenar('otraclave');
    fireEvent.click(screen.getByText('Crear cuenta'));

    expect(screen.getByText('Las contraseñas no coinciden')).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('envía los datos cuando todo es válido', () => {
    const onSubmit = jasmine.createSpy('onSubmit');
    render(<RegistrationForm onSubmit={onSubmit} />);
    llenar('secreta1');
    fireEvent.click(screen.getByText('Crear cuenta'));

    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('envía la fecha de nacimiento vacía porque es opcional', () => {
    const onSubmit = jasmine.createSpy('onSubmit');
    render(<RegistrationForm onSubmit={onSubmit} />);
    llenar('secreta1');
    fireEvent.click(screen.getByText('Crear cuenta'));

    const enviados = onSubmit.calls.mostRecent().args[0];
    expect(enviados.fechaNacimiento).toBe('');
    expect(enviados.confirmar).toBeUndefined();
  });

  it('rechaza una fecha de nacimiento futura', () => {
    const onSubmit = jasmine.createSpy('onSubmit');
    render(<RegistrationForm onSubmit={onSubmit} />);
    llenar('secreta1');
    escribir(/Fecha de nacimiento/, '2999-01-01');

    expect(screen.getByText('Ingresa una fecha válida anterior a hoy')).toBeTruthy();
    fireEvent.click(screen.getByText('Crear cuenta'));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('valida en tiempo real los máximos de nombre, apellidos y dirección', () => {
    render(<RegistrationForm onSubmit={() => {}} />);
    escribir(/^Nombre/, 'a'.repeat(51));
    escribir(/^Apellidos/, 'a'.repeat(101));
    escribir(/^Dirección/, 'a'.repeat(301));

    expect(screen.getByText('El nombre admite máximo 50 caracteres')).toBeTruthy();
    expect(screen.getByText('Los apellidos admiten máximo 100 caracteres')).toBeTruthy();
    expect(screen.getByText('La dirección admite máximo 300 caracteres')).toBeTruthy();
  });

  it('la contraseña debe tener entre 4 y 10 caracteres', () => {
    render(<RegistrationForm onSubmit={() => {}} />);
    escribir(/^Contraseña/, 'abc');
    expect(screen.getByText('La contraseña debe tener entre 4 y 10 caracteres')).toBeTruthy();
  });

  it('muestra error con un RUN inválido', () => {
    render(<RegistrationForm onSubmit={() => {}} />);
    llenar('secreta1');
    escribir(/^RUN/, '123456780');
    fireEvent.click(screen.getByText('Crear cuenta'));

    expect(screen.getByText(/RUN inválido/)).toBeTruthy();
  });
});