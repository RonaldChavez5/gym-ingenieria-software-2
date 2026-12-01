/** Campo inválido tal como lo devuelve el backend en las respuestas 400. */
export interface CampoInvalido {
  campo: string;
  mensaje: string;
}

/** Cuerpo de error único del backend: { codigo, mensaje, campos }. */
interface CuerpoError {
  codigo?: string;
  mensaje?: string;
  campos?: CampoInvalido[];
}

/**
 * Error de la API traducido a un tipo propio del cliente. Las vistas y los ViewModels solo conocen
 * esta clase, nunca la Response de fetch. estado = 0 significa que no hubo respuesta (falla de red).
 */
export class ErrorApi extends Error {
  readonly estado: number;
  readonly campos: CampoInvalido[];

  constructor(estado: number, mensaje: string, campos: CampoInvalido[] = []) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
    this.campos = campos;
  }

  static desdeRespuesta(estado: number, cuerpo: unknown): ErrorApi {
    const datos = (typeof cuerpo === 'object' && cuerpo !== null ? cuerpo : {}) as CuerpoError;
    const mensaje = datos.mensaje ?? mensajePorEstado(estado);
    return new ErrorApi(estado, mensaje, Array.isArray(datos.campos) ? datos.campos : []);
  }

  static red(): ErrorApi {
    return new ErrorApi(0, 'No se pudo conectar con el servidor. Revise su conexión e intente de nuevo.');
  }

  get esNoAutenticado(): boolean {
    return this.estado === 401;
  }

  get esProhibido(): boolean {
    return this.estado === 403;
  }

  get esConflicto(): boolean {
    return this.estado === 409;
  }
}

function mensajePorEstado(estado: number): string {
  switch (estado) {
    case 400: return 'Hay datos inválidos en la solicitud.';
    case 401: return 'Su sesión no es válida. Inicie sesión de nuevo.';
    case 403: return 'No tiene permiso para realizar esta acción.';
    case 404: return 'El recurso no existe.';
    case 409: return 'Otra persona modificó este recurso. Recargue para ver la versión más reciente.';
    default: return 'Ocurrió un error inesperado. Intente de nuevo.';
  }
}
