import { render, screen, fireEvent } from '@testing-library/react';
import ContactoPage from '../pages/store/ContactoPage.jsx';

const escribir = (etiqueta, valor) =>
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });

const enviar = () => fireEvent.click(screen.getByText('Enviar mensaje'));

describe('ContactoPage', () => {
  it('T11 · renderiza el formulario sin errores al inicio', () => {
    render(<ContactoPage />);
    expect(screen.getByLabelText(/^Nombre/)).toBeTruthy();
    expect(screen.getByLabelText(/^Correo/)).toBeTruthy();
    expect(screen.getByLabelText(/^Comentario/)).toBeTruthy();
    expect(screen.queryByText(/obligatorio/)).toBeNull();
  });

  it('T11 · muestra los tres campos obligatorios al enviar vacío', () => {
    render(<ContactoPage />);
    enviar();
    expect(screen.getByText('El nombre es obligatorio')).toBeTruthy();
    expect(screen.getByText('El correo es obligatorio')).toBeTruthy();
    expect(screen.getByText('El comentario es obligatorio')).toBeTruthy();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('T11 · valida el correo en tiempo real (solo dominios permitidos)', () => {
    render(<ContactoPage />);
    escribir(/^Correo/, 'ana@hotmail.com');
    expect(screen.getByText(/correo válido/)).toBeTruthy();

    escribir(/^Correo/, 'ana@duoc.cl');
    expect(screen.queryByText(/correo válido/)).toBeNull();
  });

  it('T11 · nombre y correo admiten máximo 100 caracteres (borde)', () => {
    render(<ContactoPage />);
    escribir(/^Nombre/, 'a'.repeat(100));
    expect(screen.queryByText('El nombre admite máximo 100 caracteres')).toBeNull();

    escribir(/^Nombre/, 'a'.repeat(101));
    escribir(/^Correo/, 'a'.repeat(92) + '@gmail.com');
    expect(screen.getByText('El nombre admite máximo 100 caracteres')).toBeTruthy();
    expect(screen.getByText('El correo admite máximo 100 caracteres')).toBeTruthy();
  });

  it('T11 · el comentario admite máximo 500 caracteres y muestra el contador', () => {
    render(<ContactoPage />);
    escribir(/^Comentario/, 'a'.repeat(500));
    expect(screen.getByText('500/500 caracteres')).toBeTruthy();
    expect(screen.queryByText(/máximo 500/)).toBeNull();

    escribir(/^Comentario/, 'a'.repeat(501));
    expect(screen.getByText('El comentario admite máximo 500 caracteres')).toBeTruthy();
  });

  it('T11 · con datos válidos muestra el mensaje de éxito y limpia el formulario', () => {
    render(<ContactoPage />);
    escribir(/^Nombre/, 'Ana Pérez');
    escribir(/^Correo/, 'ana@gmail.com');
    escribir(/^Comentario/, '¿Hacen despacho los domingos?');
    enviar();

    expect(screen.getByRole('status').textContent).toContain('Recibimos tu mensaje');
    expect(screen.getByLabelText(/^Nombre/).value).toBe('');
    expect(screen.getByLabelText(/^Comentario/).value).toBe('');
    expect(screen.queryByText(/obligatorio/)).toBeNull();
  });
});
