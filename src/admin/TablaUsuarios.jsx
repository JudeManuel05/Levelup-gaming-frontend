/** Lista los usuarios registrados en la tienda (colección "usuarios" de MongoDB). */
import { useEffect, useState } from 'react';
import { eliminarUsuario, obtenerUsuarios } from '../api/usuarios.js';

export default function TablaUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controlador = new AbortController();
    // GET /api/usuarios al montar la tabla.
    obtenerUsuarios(controlador.signal)
      .then((datos) => setUsuarios(datos))
      .catch(() => {
        if (!controlador.signal.aborted) setError('No se pudieron cargar los usuarios.');
      })
      .finally(() => {
        if (!controlador.signal.aborted) setCargando(false);
      });
    return () => controlador.abort();
  }, []);

  async function eliminar(id) {
    try {
      setError('');
      // DELETE /api/usuarios/{id}
      await eliminarUsuario(id);
      setUsuarios((lista) => lista.filter((u) => u.id !== id));
    } catch {
      setError('No se pudo eliminar el usuario.');
    }
  }

  return (
    <div className="card mt-4">
      <div className="card-body">
        <h2 className="h4">Usuarios registrados</h2>
        {cargando && <p role="status">Cargando usuarios…</p>}
        {error && (
          <p className="alert alert-warning" role="alert">
            {error}
          </p>
        )}
        {!cargando && !error && usuarios.length === 0 && (
          <p className="text-secondary">Aún no hay usuarios registrados.</p>
        )}
        {usuarios.length > 0 && (
          <div className="table-responsive">
            <table
              className="table table-hover align-middle mb-0"
              aria-label="Usuarios registrados"
            >
              <thead>
                <tr>
                  <th scope="col">Nombre</th>
                  <th scope="col">RUT</th>
                  <th scope="col">Correo</th>
                  <th scope="col">Teléfono</th>
                  <th scope="col">Registro</th>
                  <th scope="col">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {/* La contraseña nunca llega al frontend: el backend no la envía. */}
                {usuarios.map((u) => (
                  <tr key={u.id}>
                    <td>{u.nombre}</td>
                    <td>{u.rut}</td>
                    <td>{u.correo}</td>
                    <td>{u.telefono}</td>
                    <td>
                      {u.fechaRegistro
                        ? new Date(u.fechaRegistro).toLocaleDateString('es-CL')
                        : '—'}
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        aria-label={`Eliminar usuario ${u.nombre}`}
                        onClick={() => eliminar(u.id)}
                      >
                        🗑
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
