import { describe, expect, it } from 'vitest';
import { ErrorApi } from '../compartido/http/ErrorApi';
import { AlumnosViewModel } from './AlumnosViewModel';
import type { AlumnoAsignado, RepositorioAlumnos } from './RepositorioAlumnos';

function repositorioQue(listar: () => Promise<AlumnoAsignado[]>): RepositorioAlumnos {
  return { listar, consultar: () => Promise.reject(new Error('no usado')) } as unknown as RepositorioAlumnos;
}

describe('AlumnosViewModel', () => {
  it('una lista vacía produce el estado vacío', async () => {
    const vm = new AlumnosViewModel(repositorioQue(() => Promise.resolve([])));

    await vm.cargar();

    expect(vm.actual).toEqual({ tipo: 'vacio' });
  });

  it('con alumnos pasa a éxito ordenados por nombre', async () => {
    // Preparar
    const vm = new AlumnosViewModel(repositorioQue(() => Promise.resolve([
      { id: '2', nombre: 'Sofía', correo: 's@x.co', desde: '2026-11-01T00:00:00Z' },
      { id: '1', nombre: 'Ana', correo: 'a@x.co', desde: '2026-11-02T00:00:00Z' },
    ])));

    // Actuar
    await vm.cargar();

    // Comprobar
    expect(vm.actual.tipo).toBe('exito');
    if (vm.actual.tipo === 'exito') expect(vm.actual.datos.map((a) => a.nombre)).toEqual(['Ana', 'Sofía']);
  });

  it('un 403 del backend queda como error de permiso para que la vista muestre el mensaje', async () => {
    const vm = new AlumnosViewModel(repositorioQue(() => Promise.reject(new ErrorApi(403, 'Acceso denegado'))));

    await vm.cargar();

    expect(vm.actual.tipo).toBe('error');
    if (vm.actual.tipo === 'error') expect(vm.actual.error.esProhibido).toBe(true);
  });
});
