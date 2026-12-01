import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { Marco } from '../compartido/ui/Marco';
import { useObservable } from '../compartido/vista/Observable';
import { useDependencias } from '../dependencias';
import type { Rol } from './SesionAlmacen';

/**
 * Sin sesión (nunca inició o el backend respondió 401) lleva al inicio de sesión.
 * Con sesión de otro rol muestra el mensaje de permiso insuficiente, igual que un 403 del backend.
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
      {estado.usuario.rol === rol ? (
        children
      ) : (
        <div className="estado estado-prohibido" role="alert">
          <strong>Acceso no autorizado.</strong> Esta sección es solo para {rol === 'COACH' ? 'coaches' : 'alumnos'}.
        </div>
      )}
    </Marco>
  );
}
