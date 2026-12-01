import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { EstadoPantalla } from '../compartido/ui/EstadoPantalla';
import { useObservable } from '../compartido/vista/Observable';
import { useDependencias } from '../dependencias';
import { AlumnosViewModel } from './AlumnosViewModel';

const formatoFecha = new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium' });

/** Mis alumnos (coach): elegir el alumno cuyos planes de alimentación se van a administrar. */
export function PantallaAlumnos() {
  const { alumnos } = useDependencias();
  const [vm] = useState(() => new AlumnosViewModel(alumnos));
  const estado = useObservable(vm);
  const navegar = useNavigate();

  useEffect(() => {
    void vm.cargar();
  }, [vm]);

  return (
    <section>
      <h1>Mis alumnos</h1>
      <p className="subtitulo">Elija un alumno para administrar sus planes de alimentación.</p>
      <EstadoPantalla
        estado={estado}
        vacio="Todavía no tiene alumnos asignados."
        alReintentar={() => void vm.cargar()}
      >
        {(lista) => (
          <ul className="lista">
            {lista.map((alumno) => (
              <li key={alumno.id} className="tarjeta fila">
                <div>
                  <strong>{alumno.nombre}</strong>
                  <span className="secundario">{alumno.correo}</span>
                  <span className="secundario">Asignado desde {formatoFecha.format(new Date(alumno.desde))}</span>
                </div>
                <button type="button" className="boton" onClick={() => navegar(`/coach/alumnos/${alumno.id}/planes`)}>
                  Ver planes
                </button>
              </li>
            ))}
          </ul>
        )}
      </EstadoPantalla>
    </section>
  );
}
