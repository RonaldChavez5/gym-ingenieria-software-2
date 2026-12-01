import { useSyncExternalStore } from 'react';

/**
 * Estado observable sin dependencias de React. Lo usan la sesión y los ViewModels (MVVM):
 * la lógica de presentación vive en clases TypeScript puras que se prueban sin interfaz,
 * y las vistas solo se suscriben con useObservable.
 */
export class Observable<E> {
  private estado: E;
  private readonly oyentes = new Set<() => void>();

  constructor(inicial: E) {
    this.estado = inicial;
  }

  get actual(): E {
    return this.estado;
  }

  protected cambiar(nuevo: E): void {
    this.estado = nuevo;
    this.oyentes.forEach((oyente) => oyente());
  }

  readonly suscribir = (oyente: () => void): (() => void) => {
    this.oyentes.add(oyente);
    return () => {
      this.oyentes.delete(oyente);
    };
  };
}

/** Conecta una vista de React a un Observable; se vuelve a pintar cuando cambia el estado. */
export function useObservable<E>(observable: Observable<E>): E {
  return useSyncExternalStore(observable.suscribir, () => observable.actual);
}
