# Cliente web

Cliente web adaptable (PWA) del proyecto Gym, en React 19 con TypeScript y Vite. Se conecta al backend real con JWT y separa vista, lógica de presentación (ViewModel), repositorios y cliente HTTP (MVVM).

## Ejecutar en local

Requiere Node.js 20 o superior y el backend en marcha (ver [backend](../backend/README.md)).

```sh
cd frontend
npm ci
cp .env.example .env.local      # VITE_API_URL=http://localhost:8080/api
npm run dev                     # http://localhost:5173
```

| Variable | Ejemplo | Uso |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8080/api` | URL base de la API. Si falta, el cliente muestra «Configuración incompleta» en vez de usar un valor escrito en el código. Su origen debe estar en `CORS_ORIGINS` del backend (por defecto `http://localhost:5173`). |

Con `DEMO_ALUMNO_*` definidos en `backend/.env`, al arrancar el backend ya existen el coach y un alumno asignado: inicie sesión como coach y el alumno aparece en «Mis alumnos».

## Pruebas

```sh
cd frontend
npm test            # todas las pruebas del cliente (Vitest)
npm run typecheck   # comprobación de tipos
npm run build       # compilación de producción
```

| Tipo | Archivo | Qué verifica |
|---|---|---|
| Unitarias de presentación | `src/sesion/LoginViewModel.test.ts` | Login correcto guarda la sesión y navega según el rol; 401 muestra «Correo o clave incorrectos» sin dejar sesión; falla de red pasa a error; campos vacíos no llaman al backend; un token vencido se descarta. |
| Unitarias de presentación | `src/alumnos/AlumnosViewModel.test.ts` | Lista vacía produce el estado vacío; éxito ordenado; un 403 queda como error de permiso. |
| Integración HTTP | `src/compartido/http/ClienteHttp.integracion.test.ts` | Contra un servidor HTTP de prueba (MSW): un 401 con token cierra la sesión como «expirada»; se envía `Authorization: Bearer`; el login no envía token; un 403 no cierra la sesión; una caída de red da estado 0. |

MSW intercepta las peticiones de `fetch` y responde lo que define cada prueba; si una prueba hace una petición sin manejador, falla en vez de salir a la red.

## Arquitectura

```
src/
├── config.ts                  Lee VITE_API_URL
├── dependencias.tsx           Raíz de composición: crea sesión, cliente HTTP y repositorios
├── App.tsx                    Rutas; cada ruta protegida declara su rol
├── compartido/
│   ├── http/ClienteHttp.ts    Único punto que usa fetch: Bearer, ErrorApi, 401 → cierra sesión
│   ├── http/ErrorApi.ts       Error propio con estado y campos del formato { codigo, mensaje, campos }
│   ├── vista/Observable.ts    Estado observable + useObservable (une ViewModel y vista)
│   ├── vista/EstadoVista.ts   cargando | vacio | error | exito
│   └── ui/                    EstadoPantalla (los 4 estados y el 403) y Marco (barra y navegación)
├── sesion/                    SesionAlmacen (token en memoria), login, RutaProtegida
├── alumnos/                   Mis alumnos: repositorio, ViewModel y pantalla
└── alimentacion/              Pantallas de alimentación (HU06–HU08)
```

Reglas:

- **Las vistas no llaman a la API.** Una vista crea su ViewModel, se suscribe con `useObservable` y llama a sus métodos. El ViewModel usa un repositorio y el repositorio usa `ClienteHttp`.
- **El token vive solo en memoria** (`SesionAlmacen`). No se guarda en `localStorage` ni en cookies legibles desde JavaScript. Al recargar la página hay que iniciar sesión de nuevo; es una decisión consciente.
- **401:** `ClienteHttp` cierra la sesión con motivo «expirada» y `RutaProtegida` lleva a «Iniciar sesión», que muestra «Su sesión expiró». **403:** `EstadoPantalla` muestra «Acceso no autorizado»; una ruta de otro rol muestra el mismo mensaje sin llamar al backend.

### Cómo agregar una pantalla (alimentación)

1. **Repositorio** en `src/alimentacion/RepositorioAlimentacion.ts`, con las interfaces de `openapi.yaml` y métodos sobre `ClienteHttp` (`get`, `post`, `put`, `delete`).
2. **Registro** en `crearDependencias` de `src/dependencias.tsx`, al lado de `alumnos`.
3. **ViewModel** que extienda `Observable<EstadoVista<T>>` (listado o detalle) o un estado propio (formulario). Use `comoErrorApi` en el `catch`. Para el 409, `error.esConflicto` permite avisar y recargar sin sobrescribir.
4. **Vista**: `useState(() => new MiViewModel(...))`, `useObservable(vm)` y `EstadoPantalla` para los cuatro estados.
5. **Ruta** en `App.tsx`, reemplazando los componentes de `PantallasPendientes.tsx`. Las rutas ya existen: `/coach/alumnos/:alumnoId/planes` y `/alumno/alimentacion`.
6. **Pruebas**: copie el patrón de `AlumnosViewModel.test.ts` (doble del repositorio) y de `ClienteHttp.integracion.test.ts` (MSW con `servidor.use(...)`).

## Wireframes

Referencias de diseño de solo lectura (abrir los SVG en el navegador).

| Módulo | Web (960 px) | Móvil (390 px) | Pantallas |
|---|---|---|---|
| Acceso, alumnos y rutinas | [Web](wireframes-acceso-rutinas-web.svg) | [Móvil](wireframes-acceso-rutinas-movil.svg) | Registro, inicio de sesión, mis alumnos, detalle de alumno, crear/editar rutina y mi rutina. |
| Alimentación y contenido | [Web](wireframes-web.svg) | [Móvil](wireframes-movil.svg) | Inicio del alumno, consulta de alimentación, edición del plan, detalle del ejercicio y edición de contenido. |

Navegación, estados y modelo de cliente: [experiencia de usuario](../docs/experiencia-usuario.md) y [arquitectura](../docs/arquitectura.md#modelo-de-cliente-web-adaptable-instalable-pwa).
