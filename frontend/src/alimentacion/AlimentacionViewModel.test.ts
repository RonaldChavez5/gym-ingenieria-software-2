import { describe, it, expect, vi } from "vitest";
import {
  ListaPlanesViewModel,
  DetallePlanViewModel,
  EditorPlanViewModel,
  type PuertoAlimentacion,
} from "./AlimentacionViewModel";
import { ErrorApi } from "../compartido/http/ErrorApi";
import type { Plan, DatosPlan } from "./RepositorioAlimentacion";
const datos: DatosPlan = {
  nombre: "Plan semanal",
  inicio: "2026-12-01",
  fin: "2026-12-07",
  indicaciones: "Agua",
  comidas: [
    {
      id: "comida1",
      nombre: "Desayuno",
      hora: "07:00",
      porciones: [{ alimento: "Avena", cantidad: 50, unidad: "GRAMOS" }],
    },
  ],
};
const plan: Plan = {
  ...datos,
  id: "p1",
  coachId: "c1",
  alumnoId: "a1",
  version: 2,
};
const repositorio = (): PuertoAlimentacion => ({
  listar: vi.fn().mockResolvedValue([plan]),
  consultar: vi.fn().mockResolvedValue(plan),
  crear: vi.fn().mockResolvedValue(plan),
  actualizar: vi.fn().mockResolvedValue({ ...plan, version: 3 }),
});
describe("Presentación de alimentación", () => {
  it("publica carga y luego lista con la paginación solicitada", async () => {
    const repo = repositorio();
    const vm = new ListaPlanesViewModel(repo);
    const estados: string[] = [];
    vm.suscribir(() => estados.push(vm.actual.tipo));
    await vm.cargar("a1", 20);
    expect(estados).toEqual(["cargando", "exito"]);
    expect(repo.listar).toHaveBeenCalledWith("a1", 20);
    expect(vm.actual).toEqual({ tipo: "exito", datos: [plan] });
  });
  it("distingue una lista vacía de un error", async () => {
    const repo = repositorio();
    vi.mocked(repo.listar).mockResolvedValue([]);
    const vm = new ListaPlanesViewModel(repo);
    await vm.cargar();
    expect(vm.actual).toEqual({ tipo: "vacio" });
  });
  it("conserva el 403 para la pantalla de permiso", async () => {
    const repo = repositorio();
    const error = new ErrorApi(403, "Acceso denegado");
    vi.mocked(repo.consultar).mockRejectedValue(error);
    const vm = new DetallePlanViewModel(repo);
    await vm.cargar("p1");
    expect(vm.actual).toEqual({ tipo: "error", error });
  });
  it("una respuesta antigua no reemplaza la página más reciente", async () => {
    const repo = repositorio();
    let resolver!: (p: Plan[]) => void;
    vi.mocked(repo.listar)
      .mockReturnValueOnce(
        new Promise((r) => {
          resolver = r;
        }),
      )
      .mockResolvedValueOnce([]);
    const vm = new ListaPlanesViewModel(repo);
    const primera = vm.cargar("a1");
    await vm.cargar("a1", 20);
    resolver([plan]);
    await primera;
    expect(vm.actual).toEqual({ tipo: "vacio" });
  });
  it("crea y notifica el plan guardado", async () => {
    const repo = repositorio();
    const vm = new EditorPlanViewModel(repo);
    expect(await vm.guardar("a1", datos)).toEqual(plan);
    expect(repo.crear).toHaveBeenCalledExactlyOnceWith("a1", datos);
    expect(vm.actual).toEqual({ enviando: false, guardado: plan });
  });
  it("impide fechas invertidas sin invocar al repositorio", async () => {
    const repo = repositorio();
    const vm = new EditorPlanViewModel(repo);
    await vm.guardar("a1", { ...datos, fin: "2026-11-30" });
    expect(repo.crear).not.toHaveBeenCalled();
    expect(vm.actual.error?.estado).toBe(400);
  });
  it("envía la versión leída y conserva el conflicto sin reintentar", async () => {
    const repo = repositorio();
    vi.mocked(repo.actualizar).mockRejectedValue(
      new ErrorApi(409, "Versión desactualizada"),
    );
    const vm = new EditorPlanViewModel(repo);
    const copia = structuredClone(datos);
    expect(await vm.guardar("a1", datos, plan)).toBeUndefined();
    expect(repo.actualizar).toHaveBeenCalledExactlyOnceWith("p1", datos, 2);
    expect(vm.actual.error?.esConflicto).toBe(true);
    expect(datos).toEqual(copia);
  });
  it("evita dos creaciones mientras una petición está en curso", async () => {
    const repo = repositorio();
    let resolver!: (p: Plan) => void;
    vi.mocked(repo.crear).mockReturnValue(
      new Promise((r) => {
        resolver = r;
      }),
    );
    const vm = new EditorPlanViewModel(repo);
    const primera = vm.guardar("a1", datos);
    await vm.guardar("a1", datos);
    resolver(plan);
    await primera;
    expect(repo.crear).toHaveBeenCalledTimes(1);
  });
});
