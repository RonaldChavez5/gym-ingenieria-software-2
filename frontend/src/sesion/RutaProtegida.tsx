import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { Marco } from '../compartido/ui/Marco';
import { useObservable } from '../compartido/vista/Observable';
import { useDependencias } from '../dependencias';
import type { Rol } from './SesionAlmacen';

/**
 * Sin sesión (nunca inició o el backend respondió 401) lleva al inicio de sesión.
 *
 * Con sesión, la pantalla se muestra aunque el rol no sea el esperado: quien decide el permiso es el
 * servidor. La pantalla pide sus datos, el backend responde 403 y EstadoPantalla muestra «Acceso no
 * autorizado». Así el caso sin permiso se verifica en el servidor y no solo en el navegador, donde
 * cualquiera puede saltarse una comprobación. La navegación del Marco solo ofrece las secciones del rol,
 * de modo que a esta situación se llega escribiendo la dirección a mano.
 *
 * `rol` documenta para quién es la ruta y queda en el atributo data-rol-esperado para depurar.
 */
export function RutaProtegida({ rol, children }: { rol: Rol; children: ReactNode }) {
  const { sesion } = useDependencias();
  const estado = useObservable(sesion);
  const ubicacion = useLocation();

  if (estado.tipo === 'anonima') {
    return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />;
  }
  return (
    <Marco usuario={estado.usuario}>
      <div data-rol-esperado={rol}>{children}</div>
    </Marco>
  );
}
