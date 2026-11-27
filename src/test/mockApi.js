// Simula el backend en las pruebas: reemplaza window.fetch con un spy de Jasmine.
// Así las pruebas no dependen de que Spring Boot ni MongoDB estén encendidos.
import productosMock from './productos.mock.json';

// Usuario que ya existe en la "base de datos" simulada.
const usuariosMock = [
  {
    id: 'u1',
    nombre: 'Ana Rojas',
    rut: '11111111-1',
    telefono: '987654321',
    correo: 'ana@gmail.com',
    rol: 'CLIENTE',
    fechaRegistro: '2026-11-20T12:00:00Z',
  },
];

function respuesta(status, cuerpo) {
  return Promise.resolve(
    new Response(cuerpo === undefined ? null : JSON.stringify(cuerpo), {
      status,
      headers: { 'Content-Type': 'application/json' },
    }),
  );
}

/**
 * Instala una API falsa en memoria para /api/productos y /api/usuarios.
 * Cada llamada empieza con los mismos datos. Devuelve el spy de fetch.
 */
export function mockApiProductos() {
  let productos = productosMock.map((p) => ({ ...p }));
  let usuarios = usuariosMock.map((u) => ({ ...u }));

  return spyOn(window, 'fetch').and.callFake((url, opciones = {}) => {
    const metodo = opciones.method ?? 'GET';
    const [, , recurso, idTexto] = String(url).split('/');

    if (recurso === 'usuarios') {
      if (metodo === 'GET') return respuesta(200, usuarios);
      if (metodo === 'POST') {
        const datos = JSON.parse(opciones.body);
        // Igual que el backend: el correo no se puede repetir (HTTP 409).
        if (usuarios.some((u) => u.correo === datos.correo)) {
          return respuesta(409, { error: 'Ya existe una cuenta con ese correo.' });
        }
        // La respuesta del backend no incluye la contraseña.
        const { clave: _clave, ...sinClave } = datos;
        const nuevo = { ...sinClave, id: `u${usuarios.length + 1}`, rol: 'CLIENTE' };
        usuarios = [nuevo, ...usuarios];
        return respuesta(201, nuevo);
      }
      if (metodo === 'DELETE') {
        usuarios = usuarios.filter((u) => u.id !== idTexto);
        return respuesta(204);
      }
      return respuesta(405);
    }

    const id = Number(idTexto);
    if (metodo === 'GET') return respuesta(200, productos);
    if (metodo === 'POST') {
      const nuevo = {
        ...JSON.parse(opciones.body),
        id: Math.max(...productos.map((p) => p.id)) + 1,
      };
      productos = [...productos, nuevo];
      return respuesta(201, nuevo);
    }
    if (metodo === 'PUT') {
      const editado = JSON.parse(opciones.body);
      productos = productos.map((p) => (p.id === id ? editado : p));
      return respuesta(200, editado);
    }
    if (metodo === 'DELETE') {
      productos = productos.filter((p) => p.id !== id);
      return respuesta(204);
    }
    return respuesta(405);
  });
}

/** Simula que el backend está apagado (la petición falla). */
export function mockApiCaida() {
  return spyOn(window, 'fetch').and.callFake(() =>
    Promise.reject(new TypeError('Failed to fetch')),
  );
}
