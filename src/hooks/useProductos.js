import { useEffect, useState } from 'react';
import { obtenerProductos } from '../api/productos.js';

// Hook personalizado: comparte la carga del catálogo entre la tienda y el panel Admin.
// Devuelve los productos y el estado de carga o error para que cada vista decida qué mostrar.
// setProductos permite al Admin actualizar la lista después de crear, editar o eliminar.
export default function useProductos() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controlador = new AbortController();

    async function cargar() {
      try {
        // GET /api/productos: el backend lee la colección "productos" de MongoDB.
        const datos = await obtenerProductos(controlador.signal);
        setProductos(datos);
        setError(false);
      } catch {
        if (!controlador.signal.aborted) {
          setError(true);
        }
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false);
        }
      }
    }

    cargar();
    // Cancela la petición si se desmonta la vista antes de recibir la respuesta.
    return () => controlador.abort();
  }, []);

  return { productos, setProductos, cargando, error };
}
