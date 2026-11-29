# GasPro – Frontend

Aplicación web de **GasPro**, una tienda de gas licuado a domicilio (Chillán, Región de Ñuble).
Es el frontend de la Evaluación Parcial 3 de DSY1104 y consume la API REST del repositorio
**GasPro_backend** (Spring Boot + MySQL).

## Funcionalidades

- **Tienda pública:** catálogo de productos y categorías, ofertas, detalle de producto, carrito de compras,
  checkout con despacho a domicilio o retiro en tienda, y boleta de compra.
- **Cuentas:** registro e inicio de sesión con JWT. La sesión se mantiene al recargar la página.
- **Panel de administración** con permisos por rol: dashboard, órdenes, productos, categorías, usuarios y reportes.

## Tecnologías

- React 19 y Vite
- React Router
- Bootstrap 5
- `fetch` para consumir la API (con renovación automática del token)
- Karma y Jasmine para las pruebas

## Requisitos

- Node.js 20 o superior y npm
- El **backend de GasPro corriendo** en `http://localhost:8080` (ver el README de GasPro_backend)

## Cómo ejecutarlo

1. Instala las dependencias:

```
npm install
```

2. Inicia el servidor de desarrollo:

```
npm run dev
```

La aplicación queda en **http://localhost:3000**.

Por defecto se conecta a `http://localhost:8080/api/v1`. Si el backend está en otra dirección,
crea un archivo `.env` en la raíz del proyecto con:

```
VITE_API_URL=http://localhost:8080/api/v1
```

## Usuarios de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | marcela.fuentes@gmail.com | admin123 |
| Vendedor | pedro.salazar@duoc.cl | vendedor1 |
| Cliente | fer.nunez@gmail.com | cliente1 |

## Permisos por rol

| Rol | Qué puede ver y hacer |
|---|---|
| Administrador | Todo el panel: dashboard, órdenes, productos (crear, editar y eliminar), categorías, usuarios, reportes y perfil |
| Vendedor | Solo consulta: lista y detalle de productos, y lista y detalle de órdenes |
| Cliente | Solo la tienda. Si intenta entrar a `/admin`, vuelve a la tienda |

La interfaz oculta lo que cada rol no puede usar, pero la protección real está en el backend,
que responde 403 ante cualquier acción no permitida.

## Integración con la API

- `src/api/http.js` centraliza las llamadas: agrega el token JWT, interpreta los errores de la API y,
  si el token expira (401), lo renueva con el refresh token y repite la petición una vez.
- `src/api/catalogoApi.js`, `ordenesApi.js` y `usuariosApi.js` contienen las llamadas de cada módulo.
- Los tokens y la sesión se guardan en `localStorage` (`gaspro_access_token`, `gaspro_refresh_token`
  y `gaspro_sesion`), y al recargar se valida la sesión con `GET /auth/me`.
- El precio de cada compra lo calcula el servidor: el frontend solo envía código y cantidad.

## Estructura del proyecto

```
src
├── api          Llamadas a la API (fetch)
├── components   Componentes por niveles: atoms, molecules, organisms, layout y common
├── context      Estado global: sesión (AuthContext), carrito (CartContext) y catálogo (CatalogoContext)
├── hooks        Hooks personalizados (useAuth, useCart, useProductos, useCategorias, useCatalogo)
├── pages        Páginas: store (tienda) y admin (panel)
├── utils        Validaciones y formateadores
├── data         Datos locales de apoyo (por ejemplo, los blogs)
└── tests        Pruebas unitarias (Karma + Jasmine)
```

Los blogs de la tienda son contenido estático y se mantienen en el navegador, porque el backend
no tiene una entidad para ellos.

## Pruebas

```
npm test
```

Ejecuta 55 pruebas con Karma y Jasmine: validaciones, componentes, carrito, rutas protegidas,
flujos del administrador y la conversión de las boletas que entrega la API.

## Otros comandos

| Comando | Qué hace |
|---|---|
| `npm run build` | Genera la versión de producción en `dist` |
| `npm run preview` | Sirve la versión de producción para revisarla |
| `npm run lint` | Revisa el código con ESLint |
