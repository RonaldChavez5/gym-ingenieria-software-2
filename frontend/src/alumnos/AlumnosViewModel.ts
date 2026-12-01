import { Observable } from '../compartido/vista/Observable';
import { comoErrorApi, type EstadoVista } from '../compartido/vista/EstadoVista';
import type { AlumnoAsignado, RepositorioAlumnos } from './RepositorioAlumnos';

/**
 * Lista de alumnos del coach para elegir a quién administrarle los planes.
 * Expone siempre uno de los cuatro estados: cargando, vacío, error o éxito.
 */
export class AlumnosViewModel extends Observable<EstadoVista<AlumnoAsignado[]>> {
  private readonly repositorio: RepositorioAlumnos;

  constructor(repositorio: RepositorioAlumnos) {
    super({ tipo: 'cargando' });
    this.repositorio = repositorio;
  }

  async cargar(): Promise<void> {
    this.cambiar({ tipo: 'cargando' });
    try {
      const alumnos = await this.repositorio.listar();
      const ordenados = [...alumnos].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
      this.cambiar(ordenados.length === 0 ? { tipo: 'vacio' } : { tipo: 'exito', datos: ordenados });
    } catch (error) {
      this.cambiar({ tipo: 'error', error: comoErrorApi(error) });
    }
  }
}
