import type { ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router';
import { useDependencias } from '../../dependencias';
import type { UsuarioSesion } from '../../sesion/SesionAlmacen';

/** Estructura común de las pantallas con sesión: barra superior, navegación por rol y cierre de sesión. */
export function Marco({ usuario, children }: { usuario: UsuarioSesion; children: ReactNode }) {
  const { sesion } = useDependencias();
  const navegar = useNavigate();

  const cerrarSesion = () => {
    sesion.cerrar('cerrada');
    navegar('/login', { replace: true });
  };

  return (
    <div className="marco">
      <header className="barra">
        <span className="marca">Gym</span>
        <nav className="navegacion" aria-label="Principal">
          {usuario.rol === 'COACH' ? (
            <NavLink to="/coach/alumnos">Mis alumnos</NavLink>
          ) : (
            <NavLink to="/alumno/alimentacion">Mi alimentación</NavLink>
          )}
        </nav>
        <div className="usuario">
          <span>{usuario.nombre}</span>
          <span className="etiqueta">{usuario.rol === 'COACH' ? 'Coach' : 'Alumno'}</span>
          <button type="button" className="boton enlace" onClick={cerrarSesion}>Cerrar sesión</button>
        </div>
      </header>
      <main className="contenido">{children}</main>
    </div>
  );
}
