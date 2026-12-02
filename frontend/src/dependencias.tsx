import { createContext, useContext, type ReactNode } from 'react';
import { RepositorioAlimentacion } from './alimentacion/RepositorioAlimentacion';
import { RepositorioAlumnos } from './alumnos/RepositorioAlumnos';
import { ClienteHttp } from './compartido/http/ClienteHttp';
import type { Configuracion } from './config';
import { RepositorioAutenticacion } from './sesion/RepositorioAutenticacion';
import { SesionAlmacen } from './sesion/SesionAlmacen';

export interface Dependencias {
  sesion: SesionAlmacen;
  http: ClienteHttp;
  autenticacion: RepositorioAutenticacion;
  alumnos: RepositorioAlumnos;
  alimentacion: RepositorioAlimentacion;
}

export function crearDependencias(configuracion: Configuracion, sesion = new SesionAlmacen()): Dependencias {
  const http = new ClienteHttp(configuracion.apiUrl, sesion);
  return {
    sesion,
    http,
    autenticacion: new RepositorioAutenticacion(http),
    alumnos: new RepositorioAlumnos(http),
    alimentacion: new RepositorioAlimentacion(http),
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

