import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { useDependencias } from "../dependencias";
import { useObservable } from "../compartido/vista/Observable";
import { EstadoPantalla } from "../compartido/ui/EstadoPantalla";
import {
  ListaPlanesViewModel,
  DetallePlanViewModel,
  EditorPlanViewModel,
} from "./AlimentacionViewModel";
import type {
  Comida,
  DatosPlan,
  Plan,
  Unidad,
} from "./RepositorioAlimentacion";
const nuevaComida = (): Comida => ({
  id: crypto.randomUUID(),
  nombre: "",
  hora: "07:00",
  porciones: [{ alimento: "", cantidad: 1, unidad: "GRAMOS" }],
});
export function PantallaPlanesAlumno() {
  const { alumnoId } = useParams();
  return (
    <section>
      <Link className="volver" to="/coach/alumnos">
        ← Mis alumnos
      </Link>
      <h1>Planes de alimentación</h1>
      <Planes key={alumnoId} alumnoId={alumnoId} />
    </section>
  );
}
export function PantallaMiAlimentacion() {
  return (
    <section>
      <h1>Mi alimentación</h1>
      <Planes />
    </section>
  );
}
function Planes({ alumnoId }: { alumnoId?: string }) {
  const { alimentacion } = useDependencias();
  const vm = useMemo(
    () => new ListaPlanesViewModel(alimentacion),
    [alimentacion],
  );
  const estado = useObservable(vm);
  const [offset, setOffset] = useState(0);
  const [seleccion, setSeleccion] = useState<string>();
  const [nuevo, setNuevo] = useState(false);
  const [aviso, setAviso] = useState("");
  const cargar = () => void vm.cargar(alumnoId, offset);
  useEffect(() => {
    void vm.cargar(alumnoId, offset);
  }, [vm, alumnoId, offset]);
  const volver = () => {
    setSeleccion(undefined);
    setNuevo(false);
    cargar();
  };
  const guardado = (plan: Plan) => {
    setNuevo(false);
    setSeleccion(plan.id);
    setAviso("Plan guardado correctamente.");
  };
  if (nuevo && alumnoId)
    return (
      <Editor alumnoId={alumnoId} alCancelar={volver} alGuardar={guardado} />
    );
  if (seleccion)
    return (
      <>
        <Detalle
          key={seleccion}
          id={seleccion}
          alumnoId={alumnoId}
          alVolver={volver}
          alGuardar={guardado}
        />
        {aviso && (
          <p role="status" className="aviso">
            {aviso}
          </p>
        )}
      </>
    );
  return (
    <>
      <p className="subtitulo">Comidas, cantidades e indicaciones del coach.</p>
      {alumnoId && (
        <button
          className="boton"
          onClick={() => {
            setAviso("");
            setNuevo(true);
          }}
        >
          Crear plan
        </button>
      )}
      <EstadoPantalla
        estado={estado}
        vacio={
          offset
            ? "No hay más planes."
            : "Todavía no hay planes de alimentación asignados."
        }
        alReintentar={cargar}
      >
        {(planes) => (
          <ul className="lista">
            {planes.map((plan) => (
              <li className="tarjeta fila" key={plan.id}>
                <div>
                  <strong>{plan.nombre}</strong>
                  <span className="secundario">
                    {plan.inicio} a {plan.fin}
                  </span>
                </div>
                <button
                  className="boton secundario"
                  onClick={() => {
                    setAviso("");
                    setSeleccion(plan.id);
                  }}
                >
                  Ver detalle
                </button>
              </li>
            ))}
          </ul>
        )}
      </EstadoPantalla>
      <nav className="acciones" aria-label="Paginación">
        <button
          className="boton secundario"
          disabled={offset === 0 || estado.tipo === "cargando"}
          onClick={() => setOffset(offset - 20)}
        >
          Anterior
        </button>
        <span>Página {offset / 20 + 1}</span>
        <button
          className="boton secundario"
          disabled={estado.tipo !== "exito" || estado.datos.length < 20}
          onClick={() => setOffset(offset + 20)}
        >
          Siguiente
        </button>
      </nav>
    </>
  );
}
function Detalle({
  id,
  alumnoId,
  alVolver,
  alGuardar,
}: {
  id: string;
  alumnoId?: string;
  alVolver: () => void;
  alGuardar: (p: Plan) => void;
}) {
  const { alimentacion } = useDependencias();
  const vm = useMemo(
    () => new DetallePlanViewModel(alimentacion),
    [alimentacion],
  );
  const estado = useObservable(vm);
  const [editar, setEditar] = useState(false);
  useEffect(() => {
    void vm.cargar(id);
  }, [vm, id]);
  return (
    <>
      <button className="boton enlace" onClick={alVolver}>
        ← Volver a los planes
      </button>
      <EstadoPantalla
        estado={estado}
        vacio="Plan no disponible."
        alReintentar={() => void vm.cargar(id)}
      >
        {(plan) =>
          editar && alumnoId ? (
            <Editor
              key={plan.version}
              alumnoId={alumnoId}
              anterior={plan}
              alCancelar={() => setEditar(false)}
              alRecargar={() => void vm.cargar(id)}
              alGuardar={(p) => {
                setEditar(false);
                alGuardar(p);
                void vm.cargar(id);
              }}
            />
          ) : (
            <article className="tarjeta detalle-plan">
              <h2>{plan.nombre}</h2>
              <p>
                Vigencia: {plan.inicio} a {plan.fin}
              </p>
              {plan.comidas.map((comida) => (
                <section key={comida.id}>
                  <h3>
                    {comida.nombre} · {comida.hora.slice(0, 5)}
                  </h3>
                  <ul>
                    {comida.porciones.map((porcion, i) => (
                      <li key={i}>
                        {porcion.alimento}: {porcion.cantidad}{" "}
                        {porcion.unidad.toLowerCase()}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
              <h3>Indicaciones</h3>
              <p className="texto-plan">
                {plan.indicaciones || "Sin indicaciones adicionales."}
              </p>
              {alumnoId && (
                <button className="boton" onClick={() => setEditar(true)}>
                  Editar plan
                </button>
              )}
            </article>
          )
        }
      </EstadoPantalla>
    </>
  );
}
function Editor({
  alumnoId,
  anterior,
  alGuardar,
  alCancelar,
  alRecargar,
}: {
  alumnoId: string;
  anterior?: Plan;
  alGuardar: (p: Plan) => void;
  alCancelar: () => void;
  alRecargar?: () => void;
}) {
  const { alimentacion } = useDependencias();
  const vm = useMemo(
    () => new EditorPlanViewModel(alimentacion),
    [alimentacion],
  );
  const estado = useObservable(vm);
  const [datos, setDatos] = useState<DatosPlan>(() =>
    anterior
      ? structuredClone({
          nombre: anterior.nombre,
          inicio: anterior.inicio,
          fin: anterior.fin,
          indicaciones: anterior.indicaciones,
          comidas: anterior.comidas,
        })
      : {
          nombre: "",
          inicio: "",
          fin: "",
          indicaciones: "",
          comidas: [nuevaComida()],
        },
  );
  const comida = (i: number, cambio: Partial<Comida>) =>
    setDatos((d) => ({
      ...d,
      comidas: d.comidas.map((c, j) => (j === i ? { ...c, ...cambio } : c)),
    }));
  return (
    <form
      className="formulario formulario-plan tarjeta"
      onSubmit={async (e) => {
        e.preventDefault();
        const p = await vm.guardar(alumnoId, datos, anterior);
        if (p) alGuardar(p);
      }}
    >
      <h2>{anterior ? "Editar plan" : "Crear plan"}</h2>
      <fieldset disabled={estado.enviando}>
        <legend>Datos del plan</legend>
        <label>
          Nombre
          <input
            required
            maxLength={100}
            value={datos.nombre}
            onChange={(e) => setDatos({ ...datos, nombre: e.target.value })}
          />
        </label>
        <div className="columnas-plan">
          <label>
            Fecha inicial
            <input
              required
              type="date"
              value={datos.inicio}
              onChange={(e) => setDatos({ ...datos, inicio: e.target.value })}
            />
          </label>
          <label>
            Fecha final
            <input
              required
              type="date"
              min={datos.inicio}
              value={datos.fin}
              onChange={(e) => setDatos({ ...datos, fin: e.target.value })}
            />
          </label>
        </div>
        {datos.comidas.map((c, i) => (
          <fieldset key={c.id}>
            <legend>Comida {i + 1}</legend>
            <div className="columnas-plan">
              <label>
                Nombre de comida
                <input
                  required
                  maxLength={80}
                  value={c.nombre}
                  onChange={(e) => comida(i, { nombre: e.target.value })}
                />
              </label>
              <label>
                Hora
                <input
                  required
                  type="time"
                  step="any"
                  value={c.hora}
                  onChange={(e) => comida(i, { hora: e.target.value })}
                />
              </label>
            </div>
            {c.porciones.map((p, j) => (
              <div className="porcion-plan" key={j}>
                <label>
                  Alimento
                  <input
                    required
                    maxLength={120}
                    value={p.alimento}
                    onChange={(e) =>
                      comida(i, {
                        porciones: c.porciones.map((v, k) =>
                          k === j ? { ...v, alimento: e.target.value } : v,
                        ),
                      })
                    }
                  />
                </label>
                <label>
                  Cantidad
                  <input
                    required
                    type="number"
                    min="0.01"
                    max="10000"
                    step="0.01"
                    value={Number.isNaN(p.cantidad) ? "" : p.cantidad}
                    onChange={(e) =>
                      comida(i, {
                        porciones: c.porciones.map((v, k) =>
                          k === j
                            ? { ...v, cantidad: e.target.valueAsNumber }
                            : v,
                        ),
                      })
                    }
                  />
                </label>
                <label>
                  Unidad
                  <select
                    value={p.unidad}
                    onChange={(e) =>
                      comida(i, {
                        porciones: c.porciones.map((v, k) =>
                          k === j
                            ? { ...v, unidad: e.target.value as Unidad }
                            : v,
                        ),
                      })
                    }
                  >
                    <option value="GRAMOS">Gramos</option>
                    <option value="MILILITROS">Mililitros</option>
                    <option value="UNIDADES">Unidades</option>
                  </select>
                </label>
                <button
                  type="button"
                  className="boton secundario"
                  disabled={c.porciones.length === 1}
                  onClick={() =>
                    comida(i, {
                      porciones: c.porciones.filter((_, k) => k !== j),
                    })
                  }
                >
                  Quitar porción {j + 1}
                </button>
              </div>
            ))}
            <div className="acciones">
              <button
                type="button"
                className="boton secundario"
                disabled={c.porciones.length >= 20}
                onClick={() =>
                  comida(i, {
                    porciones: [
                      ...c.porciones,
                      { alimento: "", cantidad: 1, unidad: "GRAMOS" },
                    ],
                  })
                }
              >
                Agregar porción
              </button>
              <button
                type="button"
                className="boton secundario"
                disabled={datos.comidas.length === 1}
                onClick={() =>
                  setDatos({
                    ...datos,
                    comidas: datos.comidas.filter((_, k) => k !== i),
                  })
                }
              >
                Quitar comida
              </button>
            </div>
          </fieldset>
        ))}
        <button
          type="button"
          className="boton secundario"
          disabled={datos.comidas.length >= 8}
          onClick={() =>
            setDatos({ ...datos, comidas: [...datos.comidas, nuevaComida()] })
          }
        >
          Agregar comida
        </button>
        <label>
          Indicaciones
          <textarea
            maxLength={2000}
            rows={4}
            value={datos.indicaciones}
            onChange={(e) =>
              setDatos({ ...datos, indicaciones: e.target.value })
            }
          />
        </label>
      </fieldset>
      {estado.error && (
        <div role="alert" className="estado estado-error">
          <p>
            {estado.error.esProhibido
              ? "No tiene permiso para modificar este plan."
              : estado.error.message}
          </p>
          {estado.error.campos.map((c, i) => (
            <p key={i}>
              {c.campo}: {c.mensaje}
            </p>
          ))}
          {estado.error.esConflicto && alRecargar && (
            <>
              <p>
                Sus entradas se conservan. Recargar descarta esta edición y abre
                la versión vigente.
              </p>
              <button
                type="button"
                className="boton secundario"
                onClick={() => {
                  if (
                    window.confirm(
                      "¿Descartar esta edición y cargar la versión vigente?",
                    )
                  )
                    alRecargar();
                }}
              >
                Recargar versión vigente
              </button>
            </>
          )}
        </div>
      )}
      <div className="acciones">
        <button
          className="boton"
          disabled={estado.enviando || estado.error?.esConflicto}
        >
          {estado.enviando ? "Guardando…" : "Guardar plan"}
        </button>
        <button
          className="boton secundario"
          type="button"
          disabled={estado.enviando}
          onClick={alCancelar}
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
