import type { SesionAlmacen } from '../../sesion/SesionAlmacen';
import { ErrorApi } from './ErrorApi';

type Metodo = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface Opciones {
  cuerpo?: unknown;
  /** false solo para login y registro: no envía el token ni cierra la sesión ante un 401. */
  autenticado?: boolean;
}

type Fetch = (entrada: string, init: RequestInit) => Promise<Response>;

/**
 * Único punto del cliente que habla HTTP. Los repositorios lo usan; las vistas nunca.
 * - Agrega Authorization: Bearer <token> a cada petición protegida.
 * - Traduce cualquier error a ErrorApi (formato { codigo, mensaje, campos } del backend).
 * - Ante un 401 de una petición con token, cierra la sesión con motivo "expirada": la ruta
 *   protegida detecta la sesión anónima y lleva al inicio de sesión.
 */
export class ClienteHttp {
  private readonly base: string;
  private readonly sesion: SesionAlmacen;
  private readonly fetch: Fetch;

  constructor(base: string, sesion: SesionAlmacen, fetchImpl: Fetch = (entrada, init) => globalThis.fetch(entrada, init)) {
    this.base = base;
    this.sesion = sesion;
    this.fetch = fetchImpl;
  }

  get<T>(ruta: string, opciones?: Opciones): Promise<T> {
    return this.solicitar<T>('GET', ruta, opciones);
  }

  post<T>(ruta: string, cuerpo: unknown, opciones?: Opciones): Promise<T> {
    return this.solicitar<T>('POST', ruta, { ...opciones, cuerpo });
  }

  put<T>(ruta: string, cuerpo: unknown, opciones?: Opciones): Promise<T> {
    return this.solicitar<T>('PUT', ruta, { ...opciones, cuerpo });
  }

  delete(ruta: string, opciones?: Opciones): Promise<void> {
    return this.solicitar<void>('DELETE', ruta, opciones);
  }

  async solicitar<T>(metodo: Metodo, ruta: string, opciones: Opciones = {}): Promise<T> {
    const autenticado = opciones.autenticado ?? true;
    const cabeceras: Record<string, string> = { Accept: 'application/json' };
    if (opciones.cuerpo !== undefined) cabeceras['Content-Type'] = 'application/json';

    const token = autenticado ? this.sesion.token() : null;
    if (token) cabeceras.Authorization = `Bearer ${token}`;

    let respuesta: Response;
    try {
      respuesta = await this.fetch(this.base + ruta, {
        method: metodo,
        headers: cabeceras,
        body: opciones.cuerpo !== undefined ? JSON.stringify(opciones.cuerpo) : undefined,
      });
    } catch {
      throw ErrorApi.red();
    }

    const datos = await leerJson(respuesta);
    if (!respuesta.ok) {
      const error = ErrorApi.desdeRespuesta(respuesta.status, datos);
      if (error.esNoAutenticado && token) this.sesion.cerrar('expirada');
      throw error;
    }
    return datos as T;
  }
}

async function leerJson(respuesta: Response): Promise<unknown> {
  if (respuesta.status === 204) return undefined;
  const texto = await respuesta.text();
  if (!texto) return undefined;
  try {
    return JSON.parse(texto);
  } catch {
    return undefined;
  }
}
