import { ErrorApi } from '../http/ErrorApi';

/**
 * Los cuatro estados que toda pantalla del flujo debe mostrar (guía del Prototipo 2, 1c).
 * Un ViewModel de listado o detalle expone siempre uno de ellos.
 */
export type EstadoVista<T> =
  | { tipo: 'cargando' }
  | { tipo: 'vacio' }
  | { tipo: 'error'; error: ErrorApi }
  | { tipo: 'exito'; datos: T };

/** Normaliza cualquier excepción a ErrorApi para que la vista siempre tenga un mensaje que mostrar. */
export function comoErrorApi(error: unknown): ErrorApi {
  return error instanceof ErrorApi ? error : new ErrorApi(-1, 'Ocurrió un error inesperado. Intente de nuevo.');
}
