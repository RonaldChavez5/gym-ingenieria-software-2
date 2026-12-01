import { createContext, useContext, type ReactNode } from 'react';
import { RepositorioAlumnos } from './alumnos/RepositorioAlumnos';
import { ClienteHttp } from './compartido/http/ClienteHttp';
import type { Configuracion } from './config';
import { RepositorioAutenticacion } from './sesion/RepositorioAutenticacion';
import { SesionAlmacen } from './sesion/SesionAlmacen';

/**
 * Raíz de composición: el único lugar donde se crean las implementaciones concretas.
 * Las vistas piden lo que necesitan con useDependencias; así las pruebas pueden armar
 * las mismas piezas con un servidor HTTP falso (MSW) sin tocar las vistas.
 * Para alimentación: agregar aquí el RepositorioAlimentacion sobre el mismo ClienteHttp.
 */
export interface Dependencias {
  sesion: SesionAlmacen;
  http: ClienteHttp;
  autenticacion: RepositorioAutenticacion;
  alumnos: RepositorioAlumnos;
}

export function crearDependencias(configuracion: Configuracion, sesion = new SesionAlmacen()): Dependencias {
  const http = new ClienteHttp(configuracion.apiUrl, sesion);
  return {
    sesion,
    http,
    autenticacion: new RepositorioAutenticacion(http),
    alumnos: new RepositorioAlumnos(http),
  };
}

const ContextoDependencias = createContext<Dependencias | null>(null);

export function ProveedorDependencias({ valor, children }: { valor: Dependencias; children: ReactNode }) {
  return <ContextoDependencias.Provider value={valor}>{children}</ContextoDependencias.Provider>;
}

export function useDependencias(): Dependencias {
  const dependencias = useContext(ContextoDependencias);
  if (!dependencias) throw new Error('useDependencias debe usarse dentro de ProveedorDependencias');
  return dependencias;
}
