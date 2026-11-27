// Funciones que consultan /api/usuarios (colección "usuarios" en MongoDB Atlas).
const URL_API = '/api/usuarios';

// Si el backend responde con error, lanza un Error con el mensaje que envió
// (por ejemplo "Ya existe una cuenta con ese correo.").
async function revisar(respuesta) {
  if (!respuesta.ok) {
    let mensaje = `HTTP ${respuesta.status}`;
    try {
      const cuerpo = await respuesta.json();
      if (cuerpo?.error) mensaje = cuerpo.error;
    } catch {
      // La respuesta no traía JSON: se usa el código HTTP.
    }
    throw new Error(mensaje);
  }
  return respuesta.status === 204 ? null : respuesta.json();
}

/** POST /api/usuarios → guarda la cuenta; la contraseña se encripta en el backend. */
export async function registrarUsuario(datos) {
  return revisar(
    await fetch(URL_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos),
    }),
  );
}

/** GET /api/usuarios → lista de usuarios sin contraseñas (panel Admin). */
export async function obtenerUsuarios(signal) {
  return revisar(await fetch(URL_API, { signal }));
}

/** DELETE /api/usuarios/{id} */
export async function eliminarUsuario(id) {
  return revisar(await fetch(`${URL_API}/${id}`, { method: 'DELETE' }));
}
