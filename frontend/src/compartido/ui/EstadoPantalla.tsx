import type { ReactNode } from 'react';
import type { EstadoVista } from '../vista/EstadoVista';

interface Propiedades<T> {
  estado: EstadoVista<T>;
  /** Texto del estado vacío, propio de cada pantalla. */
  vacio: string;
  alReintentar?: () => void;
  children: (datos: T) => ReactNode;
}

/**
 * Pinta los cuatro estados de una pantalla de forma uniforme.
 * Un 403 muestra un mensaje de permiso insuficiente; un 401 no llega a verse porque el cliente HTTP
 * cierra la sesión y la ruta protegida lleva al inicio de sesión.
 */
export function EstadoPantalla<T>({ estado, vacio, alReintentar, children }: Propiedades<T>) {
  switch (estado.tipo) {
    case 'cargando':
      return <p className="estado estado-cargando" role="status">Cargando…</p>;
    case 'vacio':
      return <p className="estado estado-vacio">{vacio}</p>;
    case 'error':
      if (estado.error.esProhibido) {
        return (
          <div className="estado estado-prohibido" role="alert">
            <strong>Acceso no autorizado.</strong> No tiene permiso para ver esta información.
          </div>
        );
      }
      return (
        <div className="estado estado-error" role="alert">
          <p>{estado.error.message}</p>
          {alReintentar && <button type="button" className="boton secundario" onClick={alReintentar}>Reintentar</button>}
        </div>
      );
    case 'exito':
      return <>{children(estado.datos)}</>;
  }
}
