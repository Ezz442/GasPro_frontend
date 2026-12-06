const DOMINIOS_PERMITIDOS = ['duoc.cl', 'profesor.duoc.cl', 'gmail.com'];

// Correo con dominio permitido (duoc.cl, profesor.duoc.cl o gmail.com)
export function validarCorreo(correo = '') {
  const match = correo.trim().match(/^[^\s@]+@([^\s@]+\.[^\s@]+)$/);
  if (!match) return false;
  return DOMINIOS_PERMITIDOS.includes(match[1].toLowerCase());
}

// RUN chileno sin puntos ni guion (ej: 19011022K), dígito verificador módulo 11
export function validarRut(valor = '') {
  const rut = valor.trim().toUpperCase();
  if (!/^[0-9]{6,8}[0-9K]$/.test(rut)) return false;
  const cuerpo = rut.slice(0, -1);
  const dv = rut.slice(-1);
  let suma = 0;
  let multiplo = 2;
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += parseInt(cuerpo[i], 10) * multiplo;
    multiplo = multiplo === 7 ? 2 : multiplo + 1;
  }
  const resto = 11 - (suma % 11);
  const esperado = resto === 11 ? '0' : resto === 10 ? 'K' : String(resto);
  return dv === esperado;
}

// Contraseña entre 4 y 10 caracteres (Anexo 1)
export function validarClave(clave = '') {
  return clave.length >= 4 && clave.length <= 10;
}

// Texto que no supera el máximo de caracteres (vacío también es válido)
export function validarMaximo(valor, maximo) {
  return String(valor ?? '').trim().length <= maximo;
}

// Fecha de hoy en formato AAAA-MM-DD (hora local)
export function hoyISO() {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${hoy.getFullYear()}-${mes}-${dia}`;
}

// Fecha de nacimiento opcional: vacía es válida; si viene, debe ser real y anterior a hoy
export function validarFechaNacimiento(fecha = '') {
  if (!fecha) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const real = new Date(anio, mes - 1, dia);
  const existe =
    real.getFullYear() === anio && real.getMonth() === mes - 1 && real.getDate() === dia;
  return existe && anio >= 1900 && fecha < hoyISO();
}

export function validarObligatorio(valor) {
  return String(valor ?? '').trim().length > 0;
}

export function validarNumeroNoNegativo(valor) {
  const n = Number(valor);
  return valor !== '' && Number.isFinite(n) && n >= 0;
}