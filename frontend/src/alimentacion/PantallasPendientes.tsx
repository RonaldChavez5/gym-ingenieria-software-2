import { Link, useParams } from 'react-router';

/*
 * Puntos de entrada de las pantallas de alimentación (responsable: Ronald, HU06–HU08).
 * Las rutas, la sesión, la navegación por rol y el manejo de 401/403 ya funcionan; falta reemplazar
 * estos componentes por el listado, detalle, creación y edición de planes, con su RepositorioAlimentacion
 * y sus ViewModels sobre el ClienteHttp compartido (ver frontend/README.md, "Cómo agregar una pantalla").
 */

/** Coach: planes del alumno seleccionado en "Mis alumnos". */
export function PantallaPlanesAlumno() {
  const { alumnoId } = useParams();
  return (
    <section>
      <Link to="/coach/alumnos" className="volver">← Mis alumnos</Link>
      <h1>Planes de alimentación</h1>
      <p className="estado estado-vacio">
        Alumno seleccionado: <code>{alumnoId}</code>. Aquí van el listado, el detalle, la creación y la edición de planes.
      </p>
    </section>
  );
}

/** Alumno: sus planes vigentes, comidas, porciones e indicaciones. */
export function PantallaMiAlimentacion() {
  return (
    <section>
      <h1>Mi alimentación</h1>
      <p className="estado estado-vacio">Aquí el alumno consulta los planes que le asignó su coach.</p>
    </section>
  );
}
