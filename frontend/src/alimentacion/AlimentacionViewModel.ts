import { Observable } from "../compartido/vista/Observable";
import {
  comoErrorApi,
  type EstadoVista,
} from "../compartido/vista/EstadoVista";
import { ErrorApi } from "../compartido/http/ErrorApi";
import type {
  DatosPlan,
  Plan,
  RepositorioAlimentacion,
} from "./RepositorioAlimentacion";
export type PuertoAlimentacion = Pick<
  RepositorioAlimentacion,
  "listar" | "consultar" | "crear" | "actualizar"
>;
export class ListaPlanesViewModel extends Observable<EstadoVista<Plan[]>> {
  private solicitud = 0;
  constructor(private readonly repositorio: PuertoAlimentacion) {
    super({ tipo: "cargando" });
  }
  async cargar(alumnoId?: string, offset = 0) {
    const solicitud = ++this.solicitud;
    this.cambiar({ tipo: "cargando" });
    try {
      const datos = await this.repositorio.listar(alumnoId, offset);
      if (solicitud === this.solicitud)
        this.cambiar(
          datos.length ? { tipo: "exito", datos } : { tipo: "vacio" },
        );
    } catch (error) {
      if (solicitud === this.solicitud)
        this.cambiar({ tipo: "error", error: comoErrorApi(error) });
    }
  }
}
export class DetallePlanViewModel extends Observable<EstadoVista<Plan>> {
  constructor(private readonly repositorio: PuertoAlimentacion) {
    super({ tipo: "cargando" });
  }
  async cargar(id: string) {
    this.cambiar({ tipo: "cargando" });
    try {
      this.cambiar({
        tipo: "exito",
        datos: await this.repositorio.consultar(id),
      });
    } catch (error) {
      this.cambiar({ tipo: "error", error: comoErrorApi(error) });
    }
  }
}
export type EstadoEdicion = {
  enviando: boolean;
  error?: ErrorApi;
  guardado?: Plan;
};
export class EditorPlanViewModel extends Observable<EstadoEdicion> {
  constructor(private readonly repositorio: PuertoAlimentacion) {
    super({ enviando: false });
  }
  async guardar(
    alumnoId: string,
    datos: DatosPlan,
    anterior?: Plan,
  ): Promise<Plan | undefined> {
    if (this.actual.enviando) return;
    this.cambiar({ enviando: true });
    try {
      if (datos.fin < datos.inicio)
        throw new ErrorApi(
          400,
          "La fecha final no puede ser anterior a la inicial.",
        );
      const guardado = anterior
        ? await this.repositorio.actualizar(
            anterior.id,
            datos,
            anterior.version,
          )
        : await this.repositorio.crear(alumnoId, datos);
      this.cambiar({ enviando: false, guardado });
      return guardado;
    } catch (error) {
      this.cambiar({ enviando: false, error: comoErrorApi(error) });
    }
  }
}
