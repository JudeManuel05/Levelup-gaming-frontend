import {
  render,
  screen,
  cleanup,
  fireEvent,
  waitForElementToBeRemoved,
  within,
} from '@testing-library/react';
import Admin from '../admin/Admin';
import Login from '../admin/Login';
import FormProducto from '../admin/FormProducto';
import { mockApiProductos, mockApiCaida } from './mockApi';

// Cuenta las filas solo de la tabla de productos (la página también tiene la de usuarios).
function filasInventario() {
  const tabla = screen.getByRole('table', { name: 'Inventario de productos' });
  return within(tabla).getAllByRole('row').length;
}

describe('Página Admin', () => {
  afterEach(() => {
    cleanup();
  });

  /* Caso de Prueba 27 (mock): Login avisa al padre con onLogin */
  it('Login llama a onLogin al presionar "Entrar al panel"', () => {
    const onLogin = jasmine.createSpy('onLogin');
    render(<Login onLogin={onLogin} />);

    fireEvent.click(screen.getByRole('button', { name: 'Entrar al panel' }));

    expect(onLogin).toHaveBeenCalledTimes(1);
  });

  /* Caso de Prueba 28: Después del login se ve la alerta de stock crítico */
  it('muestra el panel con la alerta de stock crítico', async () => {
    mockApiProductos();
    render(<Admin />);
    expect(screen.queryByRole('table')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Entrar al panel' }));

    // En la base de datos hay 4 productos con stock entre 1 y 3.
    expect((await screen.findByRole('alert')).textContent).toContain('4 producto(s)');
    // 10 productos + 1 fila de encabezado.
    expect(filasInventario()).toBe(11);
  });

  /* Caso de Prueba 29: Los botones + y - cambian el stock */
  it('suma y resta stock de un producto (PUT a la API)', async () => {
    const fetchSpy = mockApiProductos();
    render(<Admin />);
    fireEvent.click(screen.getByRole('button', { name: 'Entrar al panel' }));

    // El teclado tiene stock 3 (crítico); al sumar 1 deja de serlo.
    fireEvent.click(
      await screen.findByRole('button', {
        name: 'Sumar stock Teclado Mecánico Corsair K70',
      }),
    );
    // findByText reintenta hasta que React muestra la respuesta de la API.
    expect(await screen.findByText(/Tienes 3 producto\(s\)/)).toBeTruthy();
    expect(fetchSpy.calls.mostRecent().args[0]).toBe('/api/productos/2');
    expect(fetchSpy.calls.mostRecent().args[1].method).toBe('PUT');

    fireEvent.click(
      screen.getByRole('button', { name: 'Restar stock Teclado Mecánico Corsair K70' }),
    );
    expect(await screen.findByText(/Tienes 4 producto\(s\)/)).toBeTruthy();
  });

  /* Caso de Prueba 30 (mock): FormProducto entrega los datos convertidos a número */
  it('FormProducto llama a onAgregar con precio y stock como números', () => {
    const onAgregar = jasmine.createSpy('onAgregar');
    render(<FormProducto onAgregar={onAgregar} />);

    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Webcam' } });
    fireEvent.change(screen.getByLabelText('Marca'), { target: { value: 'Logitech' } });
    fireEvent.change(screen.getByLabelText('Precio'), { target: { value: '49990' } });
    fireEvent.change(screen.getByLabelText('Stock'), { target: { value: '7' } });
    fireEvent.click(screen.getByRole('button', { name: 'Agregar producto' }));

    expect(onAgregar).toHaveBeenCalledWith({
      nombre: 'Webcam',
      categoria: 'Periféricos',
      marca: 'Logitech',
      precio: 49990,
      stock: 7,
    });
  });

  /* Caso de Prueba 31: Admin agrega y elimina productos, y cierra sesión */
  it('agrega y elimina productos del inventario (POST y DELETE)', async () => {
    mockApiProductos();
    render(<Admin />);
    fireEvent.click(screen.getByRole('button', { name: 'Entrar al panel' }));

    fireEvent.change(await screen.findByLabelText('Nombre'), {
      target: { value: 'Webcam' },
    });
    fireEvent.change(screen.getByLabelText('Marca'), { target: { value: 'Logitech' } });
    fireEvent.change(screen.getByLabelText('Precio'), { target: { value: '49990' } });
    fireEvent.change(screen.getByLabelText('Stock'), { target: { value: '7' } });
    fireEvent.click(screen.getByRole('button', { name: 'Agregar producto' }));
    // El backend asigna el id 11 al nuevo producto.
    expect(await screen.findByRole('rowheader', { name: '11' })).toBeTruthy();
    expect(filasInventario()).toBe(12);

    fireEvent.click(screen.getByRole('button', { name: 'Eliminar Webcam' }));
    await waitForElementToBeRemoved(() =>
      screen.queryByRole('rowheader', { name: '11' }),
    );
    expect(filasInventario()).toBe(11);

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
    expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeTruthy();
  });

  /* Caso de Prueba 38: Si el backend está apagado, el panel lo informa */
  it('muestra un error si no puede cargar el inventario', async () => {
    mockApiCaida();
    render(<Admin />);
    fireEvent.click(screen.getByRole('button', { name: 'Entrar al panel' }));

    expect(await screen.findByText(/No se pudo cargar el inventario/)).toBeTruthy();
    expect(await screen.findByText('No se pudieron cargar los usuarios.')).toBeTruthy();
  });

  /* Caso de Prueba 41: El panel lista los usuarios de MongoDB y permite eliminarlos */
  it('muestra los usuarios registrados y elimina uno (GET y DELETE /api/usuarios)', async () => {
    const fetchSpy = mockApiProductos();
    render(<Admin />);
    fireEvent.click(screen.getByRole('button', { name: 'Entrar al panel' }));

    const tabla = await screen.findByRole('table', { name: 'Usuarios registrados' });
    expect(within(tabla).getByText('ana@gmail.com')).toBeTruthy();
    // La contraseña nunca aparece en la tabla.
    expect(within(tabla).queryByText(/clave|contraseña/i)).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Eliminar usuario Ana Rojas' }));

    expect(await screen.findByText('Aún no hay usuarios registrados.')).toBeTruthy();
    expect(fetchSpy.calls.mostRecent().args[0]).toBe('/api/usuarios/u1');
  });
});
