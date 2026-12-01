import { setupServer } from 'msw/node';

/** URL base ficticia de la API en las pruebas: MSW intercepta las peticiones antes de salir a la red. */
export const API = 'http://api.pruebas/api';

/** Servidor HTTP de prueba (interceptor de red, como en la Parte 4 del Laboratorio 6). */
export const servidor = setupServer();
