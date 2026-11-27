import { useState } from 'react';
import Logo from '../components/Logo';
import useProductos from '../hooks/useProductos';
import * as api from '../api/productos.js';
import Login from './Login';
import FormProducto from './FormProducto';
import TablaUsuarios from './TablaUsuarios';

/** Inventario conectado a la API: cada cambio se guarda en MongoDB Atlas. */
function PanelInventario() {
  // GET /api/productos al montar el panel (después del login de demostración).
  const { productos, setProductos, cargando, error } = useProductos();
  // Mensaje si falla una operación (por ejemplo, el backend está apagado).
  const [errorAccion, setErrorAccion] = useState('');

  // Ejecuta una operación de la API y muestra un aviso si falla.
  async function ejecutar(operacion) {
    try {
      setErrorAccion('');
      await operacion();
    } catch {
      setErrorAccion('No se pudo guardar el cambio en la base de datos.');
    }
  }

  function cambiarStock(producto, cambio) {
    return ejecutar(async () => {
      // Math.max evita que el stock baje de 0.
      const editado = { ...producto, stock: Math.max(0, producto.stock + cambio) };
      // PUT /api/productos/{id}: Mongo actualiza el documento y devuelve el resultado.
      const guardado = await api.actualizarProducto(editado);
      setProductos((lista) => lista.map((p) => (p.id === guardado.id ? guardado : p)));
    });
  }

  function eliminarProducto(id) {
    return ejecutar(async () => {
      // DELETE /api/productos/{id}
      await api.eliminarProducto(id);
      setProductos((lista) => lista.filter((p) => p.id !== id));
    });
  }

  function agregarProducto(datos) {
    return ejecutar(async () => {
      // POST /api/productos: el backend asigna el id (mayor id + 1) y lo guarda en Mongo.
      const creado = await api.crearProducto({ ...datos, imagen: '' });
      setProductos((lista) => [...lista, creado]);
    });
  }

  // Regla de negocio: stock entre 1 y 3 unidades es crítico.
  const criticos = productos.filter((p) => p.stock > 0 && p.stock <= 3).length;

  if (cargando) return <p role="status">Cargando productos desde la base de datos…</p>;
  if (error) {
    return (
      <p className="alert alert-danger" role="alert">
        No se pudo cargar el inventario. Revisa que el backend esté iniciado.
      </p>
    );
  }

  return (
    <>
      {errorAccion && (
        <p className="alert alert-warning" role="alert">
          {errorAccion}
        </p>
      )}
      {/* && muestra la alerta solo cuando hay productos con stock crítico. */}
      {criticos > 0 && (
        <p className="alert alert-danger" role="alert">
          ⚠ Tienes {criticos} producto(s) con stock crítico (3 unidades o menos).
        </p>
      )}
      <FormProducto onAgregar={agregarProducto} />
      <div className="card">
        <div className="card-body">
          <h2 className="h4">Inventario de productos</h2>
          <div className="table-responsive">
            <table
              className="table table-hover align-middle mb-0"
              aria-label="Inventario de productos"
            >
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Producto</th>
                  <th scope="col">Categoría</th>
                  <th scope="col">Precio (CLP)</th>
                  <th scope="col">Stock</th>
                  <th scope="col">Estado</th>
                  <th scope="col">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {/* Usamos el ID como key de cada fila. */}
                {productos.map((p) => (
                  <tr
                    key={p.id}
                    className={
                      p.stock <= 0
                        ? 'table-secondary'
                        : p.stock <= 3
                          ? 'table-danger'
                          : ''
                    }
                  >
                    <th scope="row">{p.id}</th>
                    <td>{p.nombre}</td>
                    <td>{p.categoria}</td>
                    <td>${Number(p.precio).toLocaleString('es-CL')}</td>
                    <td>{p.stock}</td>
                    <td>
                      {p.stock <= 0 ? (
                        <span className="badge bg-secondary">Agotado</span>
                      ) : p.stock <= 3 ? (
                        <span className="badge bg-danger">Stock crítico</span>
                      ) : (
                        <span className="badge bg-success">Disponible</span>
                      )}
                    </td>
                    <td className="text-nowrap">
                      <button
                        className="btn btn-sm btn-outline-secondary me-1"
                        aria-label={`Restar stock ${p.nombre}`}
                        onClick={() => cambiarStock(p, -1)}
                      >
                        -
                      </button>
                      <button
                        className="btn btn-sm btn-outline-secondary me-1"
                        aria-label={`Sumar stock ${p.nombre}`}
                        onClick={() => cambiarStock(p, 1)}
                      >
                        +
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        aria-label={`Eliminar ${p.nombre}`}
                        onClick={() => eliminarProducto(p.id)}
                      >
                        🗑
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}

/** Página Admin: login de demostración (no es autenticación real) y panel de inventario. */
export default function Admin() {
  // Estado local en memoria: false muestra Login y true muestra el panel.
  // No se persiste; recargar crea el componente nuevamente con false.
  const [loggedIn, setLoggedIn] = useState(false);

  return (
    <div className="admin-page">
      <header className="site-header">
        <div className="container py-3 d-flex flex-wrap justify-content-between align-items-center gap-3">
          <a href="/" className="navbar-brand">
            <Logo />
          </a>
          <a href="/" className="btn btn-outline-light">
            Volver a la tienda
          </a>
        </div>
      </header>
      <main className="container py-5">
        {/* Renderizado condicional: solo se monta una de las dos vistas. */}
        {loggedIn ? (
          <section aria-labelledby="admin-title">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
              <div>
                <p className="eyebrow">ESPACIO DE ADMINISTRACIÓN</p>
                <h1 id="admin-title" className="h2">
                  Panel Administrativo
                </h1>
              </div>
              <button className="btn btn-outline-dark" onClick={() => setLoggedIn(false)}>
                Cerrar sesión
              </button>
            </div>
            <PanelInventario />
            {/* Usuarios creados en el formulario "Crea tu cuenta" de la tienda. */}
            <TablaUsuarios />
          </section>
        ) : (
          // Una función enviada como prop permite que el hijo solicite cambiar al padre.
          <Login onLogin={() => setLoggedIn(true)} />
        )}
      </main>
    </div>
  );
}
