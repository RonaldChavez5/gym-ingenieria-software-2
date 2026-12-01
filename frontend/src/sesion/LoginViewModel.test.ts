import { describe, expect, it } from 'vitest';
import { ErrorApi } from '../compartido/http/ErrorApi';
import { LoginViewModel } from './LoginViewModel';
import type { RepositorioAutenticacion } from './RepositorioAutenticacion';
import { SesionAlmacen, type RespuestaToken } from './SesionAlmacen';

/** Doble del repositorio: responde lo que diga cada prueba, sin HTTP. */
function repositorioQue(responde: () => Promise<RespuestaToken>): RepositorioAutenticacion {
  return { iniciarSesion: responde, perfil: () => Promise.reject(new Error('no usado')) } as unknown as RepositorioAutenticacion;
}

const respuestaCoach: RespuestaToken = {
  accessToken: 'eyJ.cabecera.firma',
  tipo: 'Bearer',
  expiraEn: 900,
  usuario: { id: 'c1', nombre: 'Coach', correo: 'coach@gym.local', rol: 'COACH' },
};

describe('LoginViewModel', () => {
  it('con credenciales válidas guarda la sesión en memoria y navega a la pantalla del rol', async () => {
    // Preparar
    const sesion = new SesionAlmacen(() => 1_000);
    const vm = new LoginViewModel(repositorioQue(() => Promise.resolve(respuestaCoach)), sesion);

    // Actuar
    await vm.iniciarSesion('coach@gym.local', 'CambieEstaClave123');

    // Comprobar
    expect(vm.actual).toEqual({ tipo: 'exito', destino: '/coach/alumnos' });
    expect(sesion.token()).toBe('eyJ.cabecera.firma');
    expect(sesion.usuario()?.rol).toBe('COACH');
  });

  it('ante un 401 muestra "Correo o clave incorrectos" y no deja sesión', async () => {
    // Preparar
    const sesion = new SesionAlmacen();
    const vm = new LoginViewModel(
      repositorioQue(() => Promise.reject(new ErrorApi(401, 'Credenciales inválidas'))),
      sesion,
    );

    // Actuar
    await vm.iniciarSesion('ana@correo.test', 'claveMala1');

    // Comprobar
    expect(vm.actual).toEqual({ tipo: 'error', mensaje: 'Correo o clave incorrectos.' });
    expect(sesion.actual.tipo).toBe('anonima');
  });

  it('ante una falla de red pasa a estado de error con el mensaje de conexión', async () => {
    const vm = new LoginViewModel(repositorioQue(() => Promise.reject(ErrorApi.red())), new SesionAlmacen());

    await vm.iniciarSesion('ana@correo.test', 'claveSegura1');

    expect(vm.actual.tipo).toBe('error');
    expect(vm.actual).toMatchObject({ mensaje: expect.stringContaining('conectar') });
  });

  it('con campos vacíos no llama al repositorio', async () => {
    // Preparar
    let llamadas = 0;
    const vm = new LoginViewModel(repositorioQue(() => { llamadas++; return Promise.resolve(respuestaCoach); }), new SesionAlmacen());

    // Actuar
    await vm.iniciarSesion('   ', '');

    // Comprobar
    expect(llamadas).toBe(0);
    expect(vm.actual.tipo).toBe('error');
  });
});

describe('SesionAlmacen', () => {
  it('un token vencido se descarta y la sesión queda anónima con motivo "expirada"', () => {
    // Preparar
    let ahora = 0;
    const sesion = new SesionAlmacen(() => ahora);
    sesion.iniciar({ ...respuestaCoach, expiraEn: 900 });

    // Actuar: pasan 15 minutos
    ahora = 900_000;

    // Comprobar
    expect(sesion.token()).toBeNull();
    expect(sesion.actual).toEqual({ tipo: 'anonima', motivo: 'expirada' });
  });
});
