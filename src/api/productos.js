// Funciones que consultan la API REST del backend (Spring Boot + MongoDB Atlas).
// Vite reenvía /api a http://localhost:8081 (ver server.proxy en vite.config.js).
const URL_API = '/api/productos';

// fetch no lanza error con 404 o 500: revisamos respuesta.ok y lanzamos uno propio.
async function revisar(respuesta) {
  if (!respuesta.ok) {
    throw new Error(`HTTP ${respuesta.status}`);
  }
  // DELETE responde 204 sin contenido; el resto devuelve JSON.
  return respuesta.status === 204 ? null : respuesta.json();
}

/** GET /api/productos → lista completa desde MongoDB. */
export async function obtenerProductos(signal) {
  return revisar(await fetch(URL_API, { signal }));
}

/** POST /api/productos → Mongo guarda el producto y el backend asigna el id. */
export async function crearProducto(datos) {
  return revisar(
    await fetch(URL_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos),
    }),
  );
}

/** PUT /api/productos/{id} → actualiza el documento (por ejemplo, el stock). */
export async function actualizarProducto(producto) {
  return revisar(
    await fetch(`${URL_API}/${producto.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(producto),
    }),
  );
}

/** DELETE /api/productos/{id} → elimina el documento de la colección. */
export async function eliminarProducto(id) {
  return revisar(await fetch(`${URL_API}/${id}`, { method: 'DELETE' }));
}
