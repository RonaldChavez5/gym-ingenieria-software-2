# Prototipo 2 · Acceso, sesión y pruebas (Pablo Luna)

Insumo para el PDF del Prototipo 2: inventario de pruebas, trazabilidad de HU02, cobertura y plan de breakpoints de la parte de acceso. Las secciones de alimentación (HU06 y HU08) las aporta Ronald.

## Inventario de pruebas

| Parte | Tipo | Clases | Casos | Comando |
|---|---|---|---|---|
| Backend | Unitarias de dominio | `RutinaTest`, `UsuarioTest`, `AsignacionYEjercicioTest` | 29 métodos (40 ejecuciones con los parametrizados) | `cd backend && mvn test` |
| Backend | Casos de uso con fakes | `ServicioAutenticacionTest`, `ServicioAlumnosYEjerciciosTest`, `ServicioRutinasTest` | 33 | `mvn test` |
| Backend | Casos de uso con mocks (Mockito) | `CasosDeUsoConMocksTest` | 6 | `mvn test` |
| Backend | Integración HTTP real (puerto aleatorio, H2) | `ApiSeguridadHttpTest` | 7: 200 ×2, 401 ×4, 403 ×1 | `mvn test` |
| Cliente | Unitarias de presentación | `LoginViewModel.test.ts`, `AlumnosViewModel.test.ts` | 8 | `cd frontend && npm test` |
| Cliente | Integración HTTP (MSW) | `ClienteHttp.integracion.test.ts` | 5 | `npm test` |

Mínimos de la división del trabajo para esta parte: 5 unitarias de dominio, 2 con dobles, 3 de integración (200, 401, 403), 1 unitaria y 1 de integración del cliente. Todos se superan.

Las pruebas de acceso y rutinas que en el Prototipo 1 estaban en el ejecutor propio `PruebasAccesoRutinas` (un `main` con 66 comprobaciones) se reorganizaron en casos JUnit independientes, con nombres descriptivos y estructura AAA (preparar, actuar, comprobar). Se agregaron casos límite (20 y 21 ejercicios, series 1/10/0/11, clave de 72 bytes con caracteres multibyte) y de error.

## Trazabilidad · HU02 Iniciar sesión

| Criterio de aceptación | Prueba que lo verifica | Resultado |
|---|---|---|
| Dadas credenciales válidas, cuando inicio sesión, entonces recibo un access token Bearer que vence en 15 minutos y contiene mi identificador y mi rol. | Backend: `ApiSeguridadHttpTest.login_conCredencialesValidas_responde200ConTokenBearerDeVidaCorta`, `ServicioAutenticacionTest.iniciarSesion_conCredencialesValidas_emiteTokenParaEseUsuario`. Cliente: `LoginViewModel › con credenciales válidas guarda la sesión en memoria y navega a la pantalla del rol` | Pasa |
| Dada una clave incorrecta o un correo inexistente, cuando inicio sesión, entonces recibo 401 con el mismo mensaje en ambos casos («Credenciales inválidas»). | Backend: `ApiSeguridadHttpTest.login_conClaveIncorrecta_responde401ConMensajeGenericoYSinToken`, `ServicioAutenticacionTest.iniciarSesion_conClaveIncorrecta_respondeNoAutenticadoConMensajeGenerico`, `ServicioAutenticacionTest.iniciarSesion_conCorreoInexistente_igualComparaContraElHashSenuelo`, `CasosDeUsoConMocksTest.iniciarSesion_conClaveIncorrecta_noEmiteToken`. Cliente: `LoginViewModel › ante un 401 muestra "Correo o clave incorrectos" y no deja sesión` | Pasa |
| Dado un token vencido, alterado o ausente, cuando llamo a un recurso protegido, entonces recibo 401 y la cabecera `WWW-Authenticate: Bearer`. | Backend: `ApiSeguridadHttpTest.misRutinas_sinToken_responde401ConCabeceraWwwAuthenticate`, `misRutinas_conTokenAlterado_responde401`, `misRutinas_conTokenVencidoFirmadoConElSecretoCorrecto_responde401`. Cliente: `ClienteHttp › un 401 en una petición con token cierra la sesión como "expirada"…`, `SesionAlmacen › un token vencido se descarta…` | Pasa |

> Antes de entregar: confirmar la columna «Resultado» con la salida de `mvn test` y `npm test` en el commit etiquetado `v0.2.0`.

## Cobertura

Meta: al menos 70 % de líneas en `dominio` y `aplicacion`. `mvn verify` hace fallar la compilación si alguno de los dos paquetes baja de esa meta, así que la meta queda verificada automáticamente.

Medición preliminar solo con las pruebas unitarias y de casos de uso (sin las de integración, que suman cobertura):

| Paquete | Líneas cubiertas | Cobertura |
|---|---|---|
| `co.edu.unal.gym.dominio` | 149 / 149 | 100 % |
| `co.edu.unal.gym.aplicacion` | 223 / 226 | 98,7 % |

**Parte menos cubierta.** En dominio y aplicación solo quedan tres líneas sin cubrir por las pruebas unitarias, todas de alimentación y contenido: `ServicioAlimentacion.java:57` (el coach lista los planes de un alumno) y `ServicioContenido.java:41-42` (el coach consulta el contenido de un ejercicio propio). `ModuloTest` prueba esas operaciones desde el rol de alumno, pero no desde el de coach; faltaría un caso unitario por cada una (módulo de alimentación). En todo el backend, lo menos cubierto por pruebas unitarias es `infraestructura` (controladores, JDBC y configuración): la guía no lo exige, y lo ejercitan las pruebas de integración HTTP. Faltaría una prueba de `SemillaDemo` con las variables `DEMO_ALUMNO_*` definidas.

![Reporte de cobertura de JaCoCo](evidencias/cobertura-jacoco.png)

## Breakpoints · login y acceso rechazado

Ejecutar el backend en modo debug desde IntelliJ (`GymApplication`, *Debug*) y el cliente con `npm run dev`, depurando en Chrome DevTools → *Sources* (los archivos aparecen como `src/...` gracias a los source maps de Vite). Las líneas corresponden al commit de esta rama.

| # | Flujo | Capa | Ubicación | Qué se verifica (valor esperado) | Valor observado |
|---|---|---|---|---|---|
| 1 | Login | Cliente | `src/sesion/LoginViewModel.ts:34` | El correo llega recortado y sin espacios; `this.actual.tipo` es `'enviando'` | |
| 2 | Login | Backend | `AutenticacionControlador.java:56` | El DTO `solicitud` trae el correo escrito en la interfaz | |
| 3 | Login | Backend | `ServicioAutenticacion.java:80` | `valida == true` con la clave correcta; step into `CifradorBCrypt.coincide` | |
| 4 | Login | Cliente | `src/sesion/SesionAlmacen.ts:47` | `respuesta.accessToken` no vacío (empieza por `eyJ`); `expiraEn` ≈ ahora + 900 000 ms | |
| 5 | Login | Cliente | `src/compartido/http/ClienteHttp.ts:54` | En la siguiente petición (`GET /alumnos`), `cabeceras.Authorization` = `Bearer eyJ…` | |
| 6 | 401 | Backend | `RespuestasSeguridad.java:32` | Se detiene antes de cualquier controlador; la pila muestra el filtro `BearerTokenAuthenticationFilter` | |
| 7 | 401 | Cliente | `src/compartido/http/ClienteHttp.ts:70` **(condicional:** `respuesta.status === 401`**)** | Solo se detiene con 401; `token` no es null, así que se cierra la sesión con motivo `'expirada'` | |

Cómo provocar el 401 en vivo con la interfaz: con la sesión abierta en el cliente, detener el backend, cambiar `JWT_SECRET` en `backend/.env` y volver a arrancarlo. El token que el cliente tiene en memoria ya no tiene una firma válida: la siguiente petición recibe 401 del backend (breakpoint 6), el cliente cierra la sesión (breakpoint 7) y muestra «Su sesión expiró. Inicie sesión de nuevo».

En cada parada: revisar la vista de variables, la pila de llamadas (*call stack*) y usar *step over* / *step into*. Anotar en la tabla el valor observado y tomar captura para el PDF.

## Hallazgo · nombres con tilde corruptos («Ana PÃ©rez»)

| | |
|---|---|
| **Síntoma** | Al iniciar sesión como coach, «Mis alumnos» mostraba «Ana PÃ©rez» y la barra superior «Coach de demostraciÃ³n». Los textos propios del cliente («sesión», «alimentación») se veían bien, así que el error venía del backend. |
| **Cómo se explicó con el depurador** | Breakpoint en el constructor de `SemillaDemo`: la variable `nombreAlumno` ya llegaba como `"Ana PÃ©rez"`, antes de tocar la base de datos o el JSON. Por lo tanto, el problema estaba en la lectura de la configuración, no en la API ni en el cliente. |
| **Causa** | `spring.config.import=optional:file:.env[.properties]` hace que Spring Boot lea `backend/.env` con su cargador de `.properties`, que decodifica en ISO-8859-1. Los bytes UTF-8 de «é» (`C3 A9`) se interpretan como dos caracteres: «Ã©». Lo mismo ocurría con los valores por defecto con tilde de `application.properties`. |
| **Corrección** | `CargadorEnvUtf8`, un `PropertySourceLoader` registrado en `META-INF/spring.factories` que lee `.env` en UTF-8, importado como `.env[.env]`. Como se carga en la misma fase que `application.properties`, variables como `SPRING_PROFILES_ACTIVE` siguen funcionando. Además, los valores por defecto de `application.properties` usan escapes (`demostraci\u00f3n`). |
| **Prueba de regresión** | `CargadorEnvUtf8Test.cargar_envEnUtf8_conservaTildesYEnies`: un `.env` en UTF-8 con «Ana Pérez Muñoz» se lee sin alterar. |
| **Commit** | `fix(backend): lee backend/.env como UTF-8` [`22ad5fa`](https://github.com/RonaldChavez5/gym-ingenieria-software-2/commit/22ad5faa659193327198371912adc0dfb8cb8529) |

Otros puntos a vigilar al depurar esta parte: que `expiraEn` llegue en segundos y se convierta a milisegundos (breakpoint 4); que la petición previa de CORS (`OPTIONS`) no se confunda con la petición real; y que un 401 del login (sin token) no cierre una sesión que no existe.

