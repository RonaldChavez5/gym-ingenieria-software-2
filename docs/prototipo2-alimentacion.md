# Prototipo 2 · Alimentación e integración

## Alcance

React, Vite y TypeScript sobre la base de sesión y HTTP compartida. El coach selecciona un alumno, lista planes, crea un plan con comidas y porciones, consulta su detalle y lo edita. El alumno consulta sus planes. Se reutilizan Spring Boot, JWT, JDBC, H2 y el contrato OpenAPI del Prototipo 1.

Las vistas usan `ListaPlanesViewModel`, `DetallePlanViewModel` y `EditorPlanViewModel`; el repositorio de alimentación usa `ClienteHttp`. La URL procede de `VITE_API_URL`. No hay peticiones HTTP directas en las vistas ni cambios en el contrato de la API.

Los formularios respetan vigencia, límites de comidas y porciones y precisión de cantidades. Los estados contemplan carga, vacío, error y éxito. El 401 cierra la sesión; el 403 muestra el rechazo. La edición transmite la versión consultada y un 409 conserva las entradas hasta cancelar o confirmar la recarga de la versión vigente.

## Pruebas y cobertura verificadas

| Conjunto | Ejecuciones | Resultado |
|---|---:|---|
| Backend: dominio | 50 | Correcto |
| Backend: casos de uso con fakes | 33 | Correcto |
| Backend: casos de uso con Mockito | 11 | Correcto |
| Backend: integración HTTP real | 18 | Correcto |
| Backend: integración MockMvc | 3 | Correcto |
| Backend: configuración UTF-8 | 3 | Correcto |
| Backend: ejecutor del módulo previo | 1 (32 comprobaciones internas) | Correcto |
| **Total backend** | **119** | **0 fallos, 0 errores, 0 omitidas** |
| Cliente: presentación | 16 | Correcto |
| Cliente: HTTP con MSW | 12 | Correcto |
| **Total cliente** | **28** | **Correcto** |

Aporte de alimentación: `PlanAlimentacionTest` (10 ejecuciones), `ServicioAlimentacionMocksTest` (5), `ApiAlimentacionHttpTest` (11), `AlimentacionViewModel.test.ts` (8) y `RepositorioAlimentacion.integracion.test.ts` (7). Las pruebas con mocks comprueban el orden de autorización/escritura y la ausencia de escrituras ante permisos o versiones inválidas. Las pruebas HTTP usan servidor real en puerto aleatorio y H2 aislado; no requieren preparar datos manualmente.

```sh
cd backend
mvn verify
```

```sh
cd frontend
npm ci
npm test
npm run build
```

JaCoCo: `backend/target/site/jacoco/index.html`. Dominio: 149/149 líneas (100 %). Aplicación: 224/226 (99,1 %). `mvn verify` verifica el mínimo del 70 % por paquete. Las dos líneas no cubiertas de aplicación están en la consulta de contenido como coach (`ServicioContenido.java:41-42`); corresponden al módulo multimedia, fuera del flujo web seleccionado. La cobertura de líneas no demuestra todas las combinaciones de permisos, por lo que se mantiene la comprobación explícita de los criterios de aceptación.

Verificación: JDK 17, Maven 3.9.11 y Node 24.22.3. En el entorno de comprobación se cargó Mockito mediante `JAVA_TOOL_OPTIONS` porque la conexión dinámica de agentes está restringida; JaCoCo permaneció activo. Instrucciones en [backend](../backend/README.md).

## Trazabilidad

Todos los casos de esta tabla pasaron en la verificación conjunta. `AHT` corresponde a `ApiAlimentacionHttpTest`; `SMT`, a `ServicioAlimentacionMocksTest`.

| Historia y criterio | Pruebas |
|---|---|
| HU02: credenciales válidas, Bearer, identidad, rol y caducidad | `ApiSeguridadHttpTest.login_conCredencialesValidas_responde200ConTokenBearerDeVidaCorta`; `ServicioAutenticacionTest.iniciarSesion_conCredencialesValidas_emiteTokenParaEseUsuario`; login del cliente. |
| HU02: clave incorrecta o correo inexistente producen rechazo genérico | `ServicioAutenticacionTest.iniciarSesion_conClaveIncorrecta_respondeNoAutenticadoConMensajeGenerico`; `iniciarSesion_conCorreoInexistente_igualComparaContraElHashSenuelo`; `ApiSeguridadHttpTest.login_conClaveIncorrecta_responde401ConMensajeGenericoYSinToken`. |
| HU02: token ausente, alterado o vencido produce 401 | `ApiSeguridadHttpTest.misRutinas_sinToken_responde401ConCabeceraWwwAuthenticate`; `misRutinas_conTokenAlterado_responde401`; `misRutinas_conTokenVencidoFirmadoConElSecretoCorrecto_responde401`; integración del cliente cierra sesión. |
| HU06: creación válida para alumno asignado con identificador y versión 0 | `AHT.crearDevuelve201LocationYDetallePersistido`; `SMT.creaUnaSolaVezDespuesDeComprobarAsignacion`; MSW verifica cuerpo y Bearer. |
| HU06: alumno no asignado produce 403 sin persistencia | `AHT.coachSinAsignacionNoPuedeCrearPlan`; `SMT.noEscribeSiElAlumnoNoEstaAsignado`. |
| HU06: cantidad no positiva, vigencia invertida y plan sin comidas producen 400 | `AHT.fechaInvalidaDevuelve400YNoPersiste`; `cantidadCeroYListaDeComidasVaciaDevuelvenCamposInvalidos`; `PlanAlimentacionTest`; validación del ViewModel. |
| HU08: consulta propia con comidas, cantidades, unidades, horarios e indicaciones | `AHT.alumnoConsultaSuPlanYNoPuedeModificarlo`; MSW lista propia; recorrido real de la vista del alumno. |
| HU08: alumno sin planes ve vacío y no recibe datos ajenos | `AHT.alumnoSinPlanesRecibeListaVacia`; `alumnoAjenoNoPuedeConsultarPlan`; ViewModel de lista vacía. |
| HU08: plan ajeno produce 403 y ausencia de token produce 401 | `AHT.alumnoAjenoNoPuedeConsultarPlan`; `consultaSinTokenDevuelve401`; MSW verifica 401 y 403. |

La edición añade la operación complementaria de HU07: `AHT.actualizarIncrementaVersionYRechazaEdicionObsoleta` comprueba 200, aumento de versión y 409 sin sobrescritura. No se incorpora la eliminación al cliente de esta entrega.

## Recorrido en navegador

Backend real y cliente Vite: login de coach, listado vacío, creación 201, detalle, edición simultánea desde otra sesión HTTP, conflicto 409 conservando el formulario, recarga de la versión vigente y nueva edición. Consulta del alumno sin controles de edición, rechazo 403 de un alumno no asignado y retorno al login al recibir un 401 real con token alterado. Vista móvil comprobada a 390 × 844 sin desbordamiento horizontal.

Capturas: [creación](evidencias/prototipo2/crear.png), [detalle del coach](evidencias/prototipo2/detalle-coach.png), [conflicto](evidencias/prototipo2/conflicto.png), [alumno móvil](evidencias/prototipo2/alumno-movil.png), [403](evidencias/prototipo2/permiso.png) y [401](evidencias/prototipo2/sesion-expirada.png). [Resultados](evidencias/prototipo2/resultados.json).

## Depuración

Sesión real mediante Chrome DevTools Protocol para el cliente y Java Debug Interface para el backend. Las referencias TypeScript de la tabla corresponden a los archivos fuente; el registro CDP contiene las líneas del JavaScript transformado por Vite. No se registran claves ni tokens.

| # | Flujo / capa | Archivo y línea | Esperado | Observado |
|---:|---|---|---|---|
| 1 | Login / presentación | `LoginViewModel.ts:34` | Estado enviando | `enviando`, correo de demostración |
| 2 | Login / controlador | `AutenticacionControlador.java:56` | Entrada al caso de uso | Pila en `iniciarSesion` antes de llamar al servicio |
| 3 | Login / aplicación | `ServicioAutenticacion.java:81` | Clave válida | `valida=true` |
| 4 | Login / controlador | `AutenticacionControlador.java:58` | Token de vida corta | `segundos=899` |
| 5 | Login / sesión | `SesionAlmacen.ts:43` | Bearer y rol coach | `tipo=Bearer`, `rol=COACH`, `expiraEn=899` |
| 6 | Crear / presentación | `AlimentacionViewModel.ts:69` | Formulario válido, envío activo | `nombre=Plan semanal`, vigencia 01–07 diciembre, `enviando=true` |
| 7 | Crear / repositorio cliente | `RepositorioAlimentacion.ts:39` | Una comida | `comidas=1` |
| 8 | Crear / controlador | `AlimentacionControlador.java:75` | DTO e identidad | `nombre=Plan semanal`, rol `COACH` |
| 9 | Crear / aplicación | `ServicioAlimentacion.java:33` | Verificar coach | `identidad.rol=COACH` |
| 10 | Crear / aplicación | `ServicioAlimentacion.java:36` | Agregado inicial | `plan.version=0` |
| 11 | Crear / JDBC, logpoint | `PlanesJdbc.java:40` | Registrar versión e insertar | `nombre=Plan semanal`, `version=0`; continuación automática |
| 12 | Crear / respuesta | `AlimentacionControlador.java:76` | Plan persistido para 201 | `plan.version=0`; HTTP posterior 201 |
| 13 | Rechazo / seguridad | `RespuestasSeguridad.java:32` | Rechazo antes del controlador | Pila en `BearerTokenAuthenticationFilter` |
| 14 | Rechazo / HTTP cliente, condicional | `ClienteHttp.ts:70` | Detener solo en 401 | Condición `respuesta.status === 401`; estado 401, token presente |

Desde `ServicioAlimentacion.crear:33`, step into entró en `Acceso.coach:26`; step over avanzó a la comprobación del rol en `Acceso:27`. La pila mantuvo controlador → servicio → validación de acceso. El logpoint registró el plan y continuó automáticamente, sin añadir logs al código de producción.

La prueba `ApiAlimentacionHttpTest.crearDevuelve201LocationYDetallePersistido` se ejecutó también bajo depurador. Se detuvo en el controlador, servicio y repositorio de producción; observó versión 0, el registro JDBC y la respuesta 201. La prueba terminó aprobada.

```sh
cd backend
mvn -Dtest=ApiAlimentacionHttpTest#crearDevuelve201LocationYDetallePersistido -Dmaven.surefire.debug test
```

Conectar el IDE mediante Remote JVM Debug al puerto 5005 y colocar los puntos 8–12. Para depurar la interfaz, arrancar `GymApplication` en Debug y el cliente con `npm run dev`; colocar los puntos del cliente en DevTools → Sources. En el punto 14 usar la condición indicada; en el 11 desactivar la suspensión y registrar `plan.nombre()` y `plan.version()`.

Registros: [backend](evidencias/prototipo2/depuracion-backend.txt), [cliente](evidencias/prototipo2/depuracion-cliente.json), [prueba de integración](evidencias/prototipo2/depuracion-prueba.txt).

## Hallazgo y regresión

El hallazgo de acceso documentado por Pablo fue la lectura de `.env` como ISO-8859-1: `Ana Pérez` aparecía como `Ana PÃ©rez`. La inspección previa de `SemillaDemo` ubicó el dato corrupto antes de persistirlo. La corrección incorporó `CargadorEnvUtf8`, el registro del cargador y la importación `.env[.env]`.

Commit disponible en el historial: [22ad5fa](https://github.com/RonaldChavez5/gym-ingenieria-software-2/commit/22ad5faa659193327198371912adc0dfb8cb8529). La referencia abreviada anterior del documento de acceso se actualizó al identificador existente en GitHub. `CargadorEnvUtf8Test.cargar_envEnUtf8_conservaTildesYEnies` pasó en esta verificación; la interfaz mostró correctamente «Ana Pérez» y «Coach de demostración».

## Mejoras y aportes

| Prototipo 1 | Prototipo 2 | Aporte |
|---|---|---|
| Wireframes y API | Login, sesión en memoria y selección de alumnos | Pablo |
| CRUD de alimentación disponible por API | Flujo web completo de alimentación y consulta del alumno | Ronald |
| Pruebas agrupadas | Casos JUnit identificables, Mockito, HTTP real, Vitest y MSW | Ambos, por módulo |
| Sin medición conjunta | JaCoCo y mínimo del 70 % automatizado | Configuración: Pablo; ampliación y comprobación: Ronald |
| Diseño de estados | Formularios con validación y conflictos 409 sin pérdida silenciosa | Ronald |
| Documentación del backend | Trazabilidad de HU02, HU06 y HU08, capturas y depuración real | Insumo de acceso: Pablo; alimentación y consolidación: Ronald |

## Video y cierre conjunto

| Tiempo | Demostración | Responsable |
|---|---|---|
| 0:00–0:35 | Contexto y login real | Pablo |
| 0:35–1:55 | Seleccionar alumno, crear, consultar y editar plan; consulta del alumno | Ronald |
| 1:55–2:25 | Manejo de 401 o 403 | Pablo |
| 2:25–3:20 | Petición desde el formulario y breakpoint del backend con variables y pila | Ronald |
| 3:20–4:30 | Pruebas del backend y cliente en verde; reporte de cobertura | Ambos |
| 4:30–4:50 | Aportes y cierre | Ambos |

Pendientes conjuntos: revisión del pull request, grabación con la intervención de ambos integrantes, incorporación del enlace accesible al video y publicación de `v0.2.0` sobre el commit integrado y validado. La etiqueta final corresponde a Pablo según la división del trabajo.
