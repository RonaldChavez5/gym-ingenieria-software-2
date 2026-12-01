import { Observable } from '../compartido/vista/Observable';

export type Rol = 'COACH' | 'ALUMNO';

export interface UsuarioSesion {
  id: string;
  nombre: string;
  correo: string;
  rol: Rol;
}

/** Respuesta de POST /api/auth/login (RespuestaToken en openapi.yaml). */
export interface RespuestaToken {
  accessToken: string;
  tipo: string;
  /** Segundos de vida que le quedan al token. */
  expiraEn: number;
  usuario: UsuarioSesion;
}

export type MotivoCierre = 'cerrada' | 'expirada';

export type EstadoSesion =
  | { tipo: 'anonima'; motivo?: MotivoCierre }
  | { tipo: 'activa'; token: string; usuario: UsuarioSesion; expiraEn: number };

/**
 * Sesión del usuario guardada SOLO en memoria (decisión del equipo según lo visto en clase):
 * el token no se escribe en localStorage ni en cookies accesibles desde JavaScript, así que un
 * script inyectado no puede leerlo después de cerrar la pestaña. Costo aceptado: al recargar
 * la página hay que iniciar sesión de nuevo.
 */
export class SesionAlmacen extends Observable<EstadoSesion> {
  private readonly reloj: () => number;

  constructor(reloj: () => number = () => Date.now()) {
    super({ tipo: 'anonima' });
    this.reloj = reloj;
  }

  iniciar(respuesta: RespuestaToken): void {
    if (!respuesta.accessToken) throw new Error('La respuesta de login no trae accessToken');
    this.cambiar({
      tipo: 'activa',
      token: respuesta.accessToken,
      usuario: respuesta.usuario,
      expiraEn: this.reloj() + respuesta.expiraEn * 1000,
    });
  }

  cerrar(motivo: MotivoCierre = 'cerrada'): void {
    this.cambiar({ tipo: 'anonima', motivo });
  }

  /** Token vigente o null. Si ya venció, cierra la sesión con motivo "expirada". */
  token(): string | null {
    const estado = this.actual;
    if (estado.tipo !== 'activa') return null;
    if (this.reloj() >= estado.expiraEn) {
      this.cerrar('expirada');
      return null;
    }
    return estado.token;
  }

  usuario(): UsuarioSesion | null {
    const estado = this.actual;
    return estado.tipo === 'activa' ? estado.usuario : null;
  }
}

/** Pantalla de inicio de cada rol después del login. */
export function rutaInicial(rol: Rol): string {
  return rol === 'COACH' ? '/coach/alumnos' : '/alumno/alimentacion';
}
