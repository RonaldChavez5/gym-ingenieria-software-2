import { afterAll, afterEach, beforeAll } from 'vitest';
import { servidor } from './servidor';

// Cualquier petición sin un manejador definido en la prueba falla: nada sale a la red real.
beforeAll(() => servidor.listen({ onUnhandledRequest: 'error' }));
afterEach(() => servidor.resetHandlers());
afterAll(() => servidor.close());
