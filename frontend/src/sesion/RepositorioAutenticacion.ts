import type { ClienteHttp } from '../compartido/http/ClienteHttp';
import type { RespuestaToken, UsuarioSesion } from './SesionAlmacen';

/** Acceso a /api/auth. Solo traduce llamadas HTTP; no decide nada de la interfaz. */
export class RepositorioAutenticacion {
  private readonly http: ClienteHttp;

  constructor(http: ClienteHttp) {
    this.http = http;
  }

  iniciarSesion(correo: string, clave: string): Promise<RespuestaToken> {
    return this.http.post<RespuestaToken>('/auth/login', { correo, clave }, { autenticado: false });
  }

  perfil(): Promise<UsuarioSesion> {
    return this.http.get<UsuarioSesion>('/auth/yo');
  }
}
