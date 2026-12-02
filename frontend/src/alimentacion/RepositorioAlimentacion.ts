import type { ClienteHttp } from "../compartido/http/ClienteHttp";
export type Unidad = "GRAMOS" | "MILILITROS" | "UNIDADES";
export interface Porcion {
  alimento: string;
  cantidad: number;
  unidad: Unidad;
}
export interface Comida {
  id: string;
  nombre: string;
  hora: string;
  porciones: Porcion[];
}
export interface DatosPlan {
  nombre: string;
  inicio: string;
  fin: string;
  comidas: Comida[];
  indicaciones: string;
}
export interface Plan extends DatosPlan {
  id: string;
  coachId: string;
  alumnoId: string;
  version: number;
}
export class RepositorioAlimentacion {
  constructor(private readonly http: ClienteHttp) {}
  listar(alumnoId?: string, offset = 0): Promise<Plan[]> {
    const ruta = alumnoId
      ? `/alumnos/${encodeURIComponent(alumnoId)}/planes`
      : "/alumno/planes";
    return this.http.get(`${ruta}?offset=${offset}&limite=20`);
  }
  consultar(id: string): Promise<Plan> {
    return this.http.get(`/planes/${encodeURIComponent(id)}`);
  }
  crear(alumnoId: string, datos: DatosPlan): Promise<Plan> {
    return this.http.post(
      `/alumnos/${encodeURIComponent(alumnoId)}/planes`,
      datos,
    );
  }
  actualizar(id: string, datos: DatosPlan, version: number): Promise<Plan> {
    return this.http.put(`/planes/${encodeURIComponent(id)}`, {
      ...datos,
      version,
    });
  }
}
