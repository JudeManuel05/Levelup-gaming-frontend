# LevelUp Gaming - Tienda Gamer en React

Evaluación Parcial 2 de DSY1104 Desarrollo Fullstack II (Duoc UC). La tienda LevelUp
Gaming de la Evaluación 1 (HTML, CSS, JavaScript y Bootstrap) se migró a React y Vite,
siguiendo la organización del ejemplo del curso: componentes, props, listas, estado,
eventos, diseño responsive con Bootstrap y CSS propio, y pruebas unitarias con Jasmine y
Karma.

## Desarrollo (Evaluación 3: frontend + backend + MongoDB Atlas)

Los productos ya no se leen de un JSON local: se piden a la API REST del proyecto
`LevelUP-Gaming-Backend` (Spring Boot), que los guarda en MongoDB Atlas.

1. En una terminal inicia el backend (ver su README) y espera `Started LevelUpApplication`.
2. En otra terminal inicia el frontend:

```sh
npm install
npm run dev
```

Durante el desarrollo, Vite reenvía `/api` a `http://localhost:8081` (`server.proxy`
en `vite.config.js`). La página de administración está en `/admin.html`.

Flujo de datos: `React (useProductos) → fetch /api/productos → Vite proxy →
Spring Boot :8081 → MongoDB Atlas (levelup.productos)`.

## Pruebas unitarias

```sh
npm test
```

Karma ejecuta con Jasmine los archivos `src/test/*.spec.jsx` en Chrome sin ventana
(ChromeHeadless). Las pruebas no necesitan el backend: `src/test/mockApi.js` reemplaza
`fetch` por una API simulada con los productos de `src/test/productos.mock.json`. Al terminar, abre `coverage/html/index.html` para ver el informe de
cobertura.

## Comprobaciones

```sh
npm run lint
npm run build
npm run format:check
```

## Organización

- `src/App.jsx`: pide los productos a la API con `useProductos`, compone las secciones y guarda el estado del carrito.
- `src/hooks/useProductos.js`: hook que hace `GET /api/productos` y entrega productos, cargando y error.
- `src/api/productos.js`: funciones `fetch` para GET, POST, PUT y DELETE de la API.
- `src/components/Header.jsx`: navegación, menú móvil con React y contador del carrito.
- `src/components/Logo.jsx`: logo compartido por Header, Footer y Admin.
- `src/components/Inicio.jsx`: portada y marcas asociadas.
- `src/components/Ofertas.jsx`: ofertas relámpago con precio anterior y descuento.
- `src/components/Catalogo.jsx`: filtro por categoría y grilla responsive de productos.
- `src/components/Producto.jsx`: tarjeta con precio, estado del stock, reemplazo para imágenes que fallan y botón Agregar al carrito.
- `src/components/Carrito.jsx`: productos agregados, total, eliminar y vaciar.
- `src/components/Blog.jsx`: artículos de noticias.
- `src/components/Registro.jsx`: formulario con validación nativa y mensajes en español.
- `src/components/Footer.jsx`: enlaces, contacto y año actual.
- `src/admin/`: página independiente con Login, inventario con stock crítico y formulario para agregar productos. Agregar, sumar/restar stock y eliminar llaman a la API y quedan guardados en MongoDB.
- `public/productos/`: imágenes de los productos.
- `src/test/`: pruebas unitarias.

## Reglas de negocio

- Stock de 3 unidades o menos: etiqueta roja en la tienda y alerta en Admin.
- No se pueden agregar al carrito más unidades que el stock disponible.
- RUT sin puntos y con guion, teléfono de 9 números, contraseña de al menos 6 caracteres.

El login de Admin es de demostración: no comprueba credenciales y al recargar vuelve al
login. Los cambios del inventario se guardan en MongoDB Atlas a través de la API.
