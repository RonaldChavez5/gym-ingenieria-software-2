import { ErrorApi } from '../compartido/http/ErrorApi';
import { Observable } from '../compartido/vista/Observable';
import type { RepositorioAutenticacion } from './RepositorioAutenticacion';
import { rutaInicial, type SesionAlmacen } from './SesionAlmacen';

export type EstadoLogin =
  | { tipo: 'inactivo' }
  | { tipo: 'enviando' }
  | { tipo: 'error'; mensaje: string }
  | { tipo: 'exito'; destino: string };

/**
 * Lógica de presentación del inicio de sesión. La vista solo pinta el estado y llama a iniciarSesion;
 * aquí se valida, se llama al repositorio, se guarda la sesión y se decide a dónde navegar según el rol.
 */
export class LoginViewModel extends Observable<EstadoLogin> {
  private readonly repositorio: RepositorioAutenticacion;
  private readonly sesion: SesionAlmacen;

  constructor(repositorio: RepositorioAutenticacion, sesion: SesionAlmacen) {
    super({ tipo: 'inactivo' });
    this.repositorio = repositorio;
    this.sesion = sesion;
  }

  async iniciarSesion(correo: string, clave: string): Promise<void> {
    if (!correo.trim() || !clave) {
      this.cambiar({ tipo: 'error', mensaje: 'Escriba su correo y su clave.' });
      return;
    }
    if (this.actual.tipo === 'enviando') return;
    this.cambiar({ tipo: 'enviando' });
    try {
      const respuesta = await this.repositorio.iniciarSesion(correo.trim(), clave);
      this.sesion.iniciar(respuesta);
      this.cambiar({ tipo: 'exito', destino: rutaInicial(respuesta.usuario.rol) });
    } catch (error) {
      this.cambiar({ tipo: 'error', mensaje: mensajeDeError(error) });
    }
  }
}

function mensajeDeError(error: unknown): string {
  if (error instanceof ErrorApi) {
    if (error.esNoAutenticado) return 'Correo o clave incorrectos.';
    if (error.estado === 400) return 'Revise el formato del correo y de la clave.';
    return error.message;
  }
  return 'Ocurrió un error inesperado. Intente de nuevo.';
}
