/**
 * Configuración del cliente. La URL del backend nunca está escrita en el código:
 * se lee de VITE_API_URL (archivo frontend/.env.local o variable de entorno al compilar).
 */
export interface Configuracion {
  /** URL base de la API, sin barra final. */
  readonly apiUrl: string;
}

export function leerConfiguracion(entorno: { VITE_API_URL?: string } = import.meta.env): Configuracion {
  const apiUrl = entorno.VITE_API_URL?.trim();
  if (!apiUrl) {
    throw new Error('Falta VITE_API_URL: copie frontend/.env.example como frontend/.env.local');
  }
  return { apiUrl: apiUrl.replace(/\/+$/, '') };
}
