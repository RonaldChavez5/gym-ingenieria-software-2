import type { ClienteHttp } from '../compartido/http/ClienteHttp';

/** AlumnoAsignado en openapi.yaml: alumno con relación vigente con el coach autenticado. */
export interface AlumnoAsignado {
  id: string;
  nombre: string;
  correo: string;
  /** Fecha ISO-8601 de la asignación. */
  desde: string;
}

/** Acceso a /api/alumnos (exclusivo del coach). */
export class RepositorioAlumnos {
  private readonly http: ClienteHttp;

  constructor(http: ClienteHttp) {
    this.http = http;
  }

  listar(offset = 0, limite = 50): Promise<AlumnoAsignado[]> {
    return this.http.get<AlumnoAsignado[]>(`/alumnos?offset=${offset}&limite=${limite}`);
  }

  consultar(alumnoId: string): Promise<AlumnoAsignado> {
    return this.http.get<AlumnoAsignado>(`/alumnos/${encodeURIComponent(alumnoId)}`);
  }
}
