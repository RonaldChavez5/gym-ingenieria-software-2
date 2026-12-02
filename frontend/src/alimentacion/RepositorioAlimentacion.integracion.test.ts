import { http, HttpResponse } from "msw";
import { describe, it, expect } from "vitest";
import { API, servidor } from "../pruebas/servidor";
import { crearDependencias } from "../dependencias";
import { EditorPlanViewModel } from "./AlimentacionViewModel";
import type { DatosPlan } from "./RepositorioAlimentacion";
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
const plan = { ...datos, id: "p1", coachId: "c1", alumnoId: "a1", version: 0 };
function armar(rol: "COACH" | "ALUMNO" = "COACH") {
  const d = crearDependencias({ apiUrl: API });
  d.sesion.iniciar({
    accessToken: "token",
    tipo: "Bearer",
    expiraEn: 900,
    usuario: {
      id: rol === "COACH" ? "c1" : "a1",
      nombre: "Ana",
      correo: "ana@test.local",
      rol,
    },
  });
  return d;
}
describe("Alimentación con HTTP y MSW", () => {
  it("crea con Bearer y cuerpo de contrato; consulta el detalle persistido", async () => {
    const { alimentacion } = armar();
    let recibido: unknown;
    let token: string | null = null;
    servidor.use(
      http.post(`${API}/alumnos/a1/planes`, async ({ request }) => {
        recibido = await request.json();
        token = request.headers.get("Authorization");
        return HttpResponse.json(plan, { status: 201 });
      }),
      http.get(`${API}/planes/p1`, () => HttpResponse.json(plan)),
    );
    expect(await alimentacion.crear("a1", datos)).toEqual(plan);
    expect(recibido).toEqual(datos);
    expect(token).toBe("Bearer token");
    expect(await alimentacion.consultar("p1")).toEqual(plan);
  });
  it("lista los planes propios del alumno y envía paginación", async () => {
    const { alimentacion } = armar("ALUMNO");
    let consulta = "";
    servidor.use(
      http.get(`${API}/alumno/planes`, ({ request }) => {
        consulta = new URL(request.url).search;
        return HttpResponse.json([plan]);
      }),
    );
    expect(await alimentacion.listar(undefined, 20)).toEqual([plan]);
    expect(consulta).toBe("?offset=20&limite=20");
  });
  it("una sesión rechazada durante la consulta se cierra", async () => {
    const { alimentacion, sesion } = armar();
    servidor.use(
      http.get(`${API}/planes/p1`, () =>
        HttpResponse.json(
          { mensaje: "Autenticación requerida" },
          { status: 401 },
        ),
      ),
    );
    await expect(alimentacion.consultar("p1")).rejects.toMatchObject({
      estado: 401,
    });
    expect(sesion.actual).toEqual({ tipo: "anonima", motivo: "expirada" });
  });
  it("403 mantiene la sesión para mostrar el rechazo de permisos", async () => {
    const { alimentacion, sesion } = armar();
    servidor.use(
      http.get(`${API}/alumnos/a1/planes`, () =>
        HttpResponse.json({ mensaje: "Acceso denegado" }, { status: 403 }),
      ),
    );
    await expect(alimentacion.listar("a1")).rejects.toMatchObject({
      estado: 403,
    });
    expect(sesion.actual.tipo).toBe("activa");
  });
  it("edita con versión y publica el nuevo valor devuelto", async () => {
    const { alimentacion } = armar();
    let recibido: unknown;
    servidor.use(
      http.put(`${API}/planes/p1`, async ({ request }) => {
        recibido = await request.json();
        return HttpResponse.json({ ...plan, nombre: "Nuevo", version: 1 });
      }),
    );
    const vm = new EditorPlanViewModel(alimentacion);
    await vm.guardar("a1", { ...datos, nombre: "Nuevo" }, plan);
    expect(recibido).toEqual({ ...datos, nombre: "Nuevo", version: 0 });
    expect(vm.actual.guardado?.version).toBe(1);
  });
  it("409 no se transforma en éxito ni provoca otra escritura", async () => {
    const { alimentacion } = armar();
    let llamadas = 0;
    servidor.use(
      http.put(`${API}/planes/p1`, () => {
        llamadas++;
        return HttpResponse.json(
          { mensaje: "Conflicto de versión" },
          { status: 409 },
        );
      }),
    );
    const vm = new EditorPlanViewModel(alimentacion);
    await vm.guardar("a1", datos, plan);
    expect(vm.actual.error?.estado).toBe(409);
    expect(vm.actual.guardado).toBeUndefined();
    expect(llamadas).toBe(1);
  });
  it("expone los errores de campo del backend", async () => {
    const { alimentacion } = armar();
    const campos = [{ campo: "nombre", mensaje: "no debe estar vacío" }];
    servidor.use(
      http.post(`${API}/alumnos/a1/planes`, () =>
        HttpResponse.json(
          { mensaje: "Datos inválidos", campos },
          { status: 400 },
        ),
      ),
    );
    const vm = new EditorPlanViewModel(alimentacion);
    await vm.guardar("a1", datos);
    expect(vm.actual.error?.campos).toEqual(campos);
  });
});
