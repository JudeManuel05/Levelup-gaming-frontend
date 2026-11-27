import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import Registro from '../components/Registro';
import { mockApiProductos, mockApiCaida } from './mockApi';

describe('Componente Registro', () => {
  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  /* Caso de Prueba 20: Los campos vacíos muestran los mensajes de la Evaluación 1 */
  it('muestra "Ingresa tu nombre." si el formulario está vacío', () => {
    render(<Registro />);

    // Al presionar el botón, el navegador valida los campos required.
    fireEvent.click(screen.getByRole('button', { name: 'Crear usuario' }));

    expect(screen.getByLabelText('Nombre').validationMessage).toBe('Ingresa tu nombre.');
    expect(screen.getByLabelText('RUT').validationMessage).toBe('Ingresa tu RUT.');
  });

  /* Caso de Prueba 21: Un RUT con puntos no cumple el pattern */
  it('muestra un mensaje si el RUT tiene puntos', () => {
    render(<Registro />);
    const rut = screen.getByLabelText('RUT');

    fireEvent.change(rut, { target: { value: '12.345.678-9' } });
    fireEvent.click(screen.getByRole('button', { name: 'Crear usuario' }));

    expect(rut.validationMessage).toBe(
      'El RUT debe ir sin puntos y con guion. Ej: 12345678-9',
    );
  });

  /* Caso de Prueba 22: Teléfono, correo y contraseña con formato incorrecto */
  it('muestra los mensajes de teléfono, correo y contraseña inválidos', () => {
    render(<Registro />);

    fireEvent.change(screen.getByLabelText('Teléfono'), { target: { value: '1234' } });
    fireEvent.change(screen.getByLabelText('Correo'), { target: { value: 'juan' } });
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: '123' } });
    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Al' } });
    fireEvent.click(screen.getByRole('button', { name: 'Crear usuario' }));

    expect(screen.getByLabelText('Teléfono').validationMessage).toBe(
      'El teléfono debe tener 9 números. Ej: 912345678',
    );
    expect(screen.getByLabelText('Correo').validationMessage).toBe(
      'El correo debe tener @ y un punto. Ej: juan@gmail.com',
    );
    expect(screen.getByLabelText('Contraseña').validationMessage).toBe(
      'La contraseña debe tener al menos 6 caracteres.',
    );
    expect(screen.getByLabelText('Nombre').validationMessage).toBe(
      'El nombre debe tener al menos 3 letras.',
    );
  });

  // Llena el formulario con datos válidos.
  function llenarFormulario(correo = 'juan@gmail.com') {
    fireEvent.change(screen.getByLabelText('Nombre'), {
      target: { value: 'Juan Pérez' },
    });
    fireEvent.change(screen.getByLabelText('RUT'), { target: { value: '12345678-9' } });
    fireEvent.change(screen.getByLabelText('Teléfono'), {
      target: { value: '912345678' },
    });
    fireEvent.change(screen.getByLabelText('Correo'), { target: { value: correo } });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: 'secreto1' },
    });
  }

  /* Caso de Prueba 23: Con datos válidos envía POST /api/usuarios y muestra el mensaje */
  it('crea el usuario en la base de datos con datos válidos', async () => {
    const fetchSpy = mockApiProductos();
    render(<Registro />);

    llenarFormulario();
    fireEvent.click(screen.getByRole('button', { name: 'Crear usuario' }));

    expect(
      await screen.findByText('✅ Usuario creado. ¡Bienvenido, Juan Pérez!'),
    ).toBeTruthy();
    const [url, opciones] = fetchSpy.calls.mostRecent().args;
    expect(url).toBe('/api/usuarios');
    expect(opciones.method).toBe('POST');
    expect(JSON.parse(opciones.body)).toEqual({
      nombre: 'Juan Pérez',
      rut: '12345678-9',
      telefono: '912345678',
      correo: 'juan@gmail.com',
      clave: 'secreto1',
    });
    // Se recuerda en el navegador sin la contraseña.
    expect(localStorage.getItem('nombre')).toBe('Juan Pérez');
    expect(localStorage.getItem('correo')).toBe('juan@gmail.com');

    // Al volver a escribir, onInput limpia el mensaje anterior.
    fireEvent.input(screen.getByLabelText('Nombre'), { target: { value: 'Juan' } });
    expect(screen.getByRole('status').textContent).toBe('');
  });

  /* Caso de Prueba 39: Un correo ya registrado muestra el error del backend (409) */
  it('muestra un error si el correo ya está registrado', async () => {
    mockApiProductos();
    render(<Registro />);

    // ana@gmail.com ya existe en la base de datos simulada.
    llenarFormulario('ana@gmail.com');
    fireEvent.click(screen.getByRole('button', { name: 'Crear usuario' }));

    expect(
      await screen.findByText('❌ Ya existe una cuenta con ese correo.'),
    ).toBeTruthy();
    expect(localStorage.getItem('correo')).toBeNull();
  });

  /* Caso de Prueba 40: Si el backend está apagado se avisa al usuario */
  it('avisa si no puede conectarse con el servidor', async () => {
    mockApiCaida();
    render(<Registro />);

    llenarFormulario();
    fireEvent.click(screen.getByRole('button', { name: 'Crear usuario' }));

    expect(
      await screen.findByText(
        '❌ No se pudo conectar con el servidor. Intenta más tarde.',
      ),
    ).toBeTruthy();
  });
});
