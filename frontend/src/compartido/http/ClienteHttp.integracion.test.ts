import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { RepositorioAlumnos } from '../../alumnos/RepositorioAlumnos';
import { API, servidor } from '../../pruebas/servidor';
import { RepositorioAutenticacion } from '../../sesion/RepositorioAutenticacion';
import { SesionAlmacen } from '../../sesion/SesionAlmacen';
import { ClienteHttp } from './ClienteHttp';
import { ErrorApi } from './ErrorApi';

/**
 * Integración del cliente HTTP y los repositorios contra un servidor HTTP de prueba (MSW).
 * Se ejercita el fetch real del navegador/Node; solo la red está interceptada.
 */
function armar() {
  const sesion = new SesionAlmacen();
  const cliente = new ClienteHttp(API, sesion);
  return { sesion, autenticacion: new RepositorioAutenticacion(cliente), alumnos: new RepositorioAlumnos(cliente) };
}

const usuarioCoach = { id: 'c1', nombre: 'Coach', correo: 'coach@gym.local', rol: 'COACH' as const };

describe('ClienteHttp con servidor de prueba', () => {
  it('un 401 en una petición con token cierra la sesión como "expirada" y llega como ErrorApi 401', async () => {
    // Preparar: sesión activa y backend que ya no acepta el token
    const { sesion, alumnos } = armar();
    sesion.iniciar({ accessToken: 'token-vencido', tipo: 'Bearer', expiraEn: 900, usuario: usuarioCoach });
    servidor.use(http.get(`${API}/alumnos`, () => HttpResponse.json(
      { codigo: '401', mensaje: 'Autenticación requerida', campos: [] },
      { status: 401, headers: { 'WWW-Authenticate': 'Bearer' } },
    )));

    // Actuar
    const error = await alumnos.listar().catch((e: unknown) => e);

    // Comprobar
    expect(error).toBeInstanceOf(ErrorApi);
    expect((error as ErrorApi).estado).toBe(401);
    expect(sesion.actual).toEqual({ tipo: 'anonima', motivo: 'expirada' });
  });

  it('envía Authorization: Bearer <token> en cada petición protegida', async () => {
    // Preparar
    const { sesion, alumnos } = armar();
    sesion.iniciar({ accessToken: 'abc.def.ghi', tipo: 'Bearer', expiraEn: 900, usuario: usuarioCoach });
    let cabecera: string | null = null;
    servidor.use(http.get(`${API}/alumnos`, ({ request }) => {
      cabecera = request.headers.get('Authorization');
      return HttpResponse.json([]);
    }));

    // Actuar
    await alumnos.listar();

    // Comprobar
    expect(cabecera).toBe('Bearer abc.def.ghi');
  });

  it('el login no envía token y un 401 de credenciales no toca la sesión', async () => {
    // Preparar
    const { sesion, autenticacion } = armar();
    let cabecera: string | null = 'sin leer';
    servidor.use(http.post(`${API}/auth/login`, ({ request }) => {
      cabecera = request.headers.get('Authorization');
      return HttpResponse.json({ codigo: '401', mensaje: 'Credenciales inválidas', campos: [] }, { status: 401 });
    }));

    // Actuar
    const error = await autenticacion.iniciarSesion('ana@correo.test', 'mala1234').catch((e: unknown) => e);

    // Comprobar
    expect(cabecera).toBeNull();
    expect((error as ErrorApi).message).toBe('Credenciales inválidas');
    expect(sesion.actual).toEqual({ tipo: 'anonima' });
  });

  it('una respuesta 403 se traduce a ErrorApi de permiso sin cerrar la sesión', async () => {
    // Preparar
    const { sesion, alumnos } = armar();
    sesion.iniciar({ accessToken: 'token-alumno', tipo: 'Bearer', expiraEn: 900, usuario: { ...usuarioCoach, rol: 'ALUMNO' } });
    servidor.use(http.get(`${API}/alumnos`, () =>
      HttpResponse.json({ codigo: '403', mensaje: 'Acceso denegado', campos: [] }, { status: 403 })));

    // Actuar
    const error = (await alumnos.listar().catch((e: unknown) => e)) as ErrorApi;

    // Comprobar
    expect(error.esProhibido).toBe(true);
    expect(sesion.actual.tipo).toBe('activa');
  });

  it('si el servidor no responde, el error es de red (estado 0)', async () => {
    // Preparar
    const { sesion, alumnos } = armar();
    sesion.iniciar({ accessToken: 't', tipo: 'Bearer', expiraEn: 900, usuario: usuarioCoach });
    servidor.use(http.get(`${API}/alumnos`, () => HttpResponse.error()));

    // Actuar
    const error = (await alumnos.listar().catch((e: unknown) => e)) as ErrorApi;

    // Comprobar
    expect(error.estado).toBe(0);
  });
});
